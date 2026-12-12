import {
  AxiosError,
  AxiosHeaders,
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";
import { MOCK_LATENCY_MS } from "./config";
import {
  BRANDS,
  COMPOSITIONS,
  db,
  MOCK_EMPLOYEE,
  MOCK_TOKEN,
  nextChangeRule,
  PACKAGE_TYPES,
  VISCOSITIES,
} from "./data";

/**
 * Adapter do axios que substitui a rede no modo mock. Cobre todas as rotas
 * usadas pelo app; qualquer outra responde 404 e aparece no log como
 * "[mock] rota sem mock".
 */

const parseBody = (data: unknown): any => {
  if (typeof data !== "string") return data;
  try {
    return JSON.parse(data);
  } catch {
    return data;
  }
};

const respond = (
  config: InternalAxiosRequestConfig,
  status: number,
  data: unknown = "",
): AxiosResponse => ({
  data,
  status,
  statusText: String(status),
  headers: new AxiosHeaders(),
  config,
  request: {},
});

const fail = (config: InternalAxiosRequestConfig, status: number, data: unknown) =>
  new AxiosError(
    `Request failed with status code ${status}`,
    status >= 500 ? AxiosError.ERR_BAD_RESPONSE : AxiosError.ERR_BAD_REQUEST,
    config,
    {},
    respond(config, status, data),
  );

const header = (config: InternalAxiosRequestConfig, name: string) => {
  const value = (config.headers as any)?.[name] ?? (config.headers as any)?.get?.(name);
  return value === undefined || value === null ? undefined : String(value);
};

const paginate = <T,>(items: T[], config: InternalAxiosRequestConfig) => {
  const page = Math.max(1, Number(header(config, "page") ?? 1));
  const pageSize = Math.max(1, Number(header(config, "pageSize") ?? 10));
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  return {
    page,
    pageSize,
    totalCount: items.length,
    totalPages,
    data: items.slice((page - 1) * pageSize, page * pageSize),
  };
};

const route = (
  config: InternalAxiosRequestConfig,
): { status: number; data: unknown } => {
  const method = (config.method ?? "get").toLowerCase();
  const path = (config.url ?? "").split("?")[0].replace(/\/+$/, "");
  const params = (config.params ?? {}) as Record<string, any>;
  const body = parseBody(config.data);
  let match: RegExpMatchArray | null;

  // --- Autenticação: qualquer e-mail/senha entra como o funcionário mock.
  if (method === "post" && path === "/employees/login") {
    return {
      status: 200,
      data: {
        id: MOCK_EMPLOYEE.id,
        username: MOCK_EMPLOYEE.name,
        email: body?.email || MOCK_EMPLOYEE.email,
        token: MOCK_TOKEN,
        sessionTimeout: 86_400,
      },
    };
  }

  // --- Funcionário
  if (method === "patch" && (match = path.match(/^\/employees\/([^/]+)\/profile-photo$/))) {
    return { status: 200, data: { success: true } };
  }
  if (method === "get" && (match = path.match(/^\/employees\/([^/]+)$/))) {
    return { status: 200, data: { ...MOCK_EMPLOYEE, id: match[1] } };
  }

  // --- Veículo e cliente
  if (method === "patch" && (match = path.match(/^\/vehicles\/([^/]+)\/approve$/))) {
    const vehicle = db.approveVehicle(match[1], body ?? {});
    return vehicle
      ? { status: 200, data: vehicle }
      : { status: 409, data: { message: "Não foi possível aprovar: confira a placa." } };
  }
  if (method === "get" && (match = path.match(/^\/vehicles\/([A-Za-z0-9]+)$/))) {
    const vehicle = db.vehicleByPlate(match[1].toUpperCase());
    return vehicle
      ? { status: 200, data: vehicle }
      : { status: 404, data: { message: "Veículo não encontrado." } };
  }
  if (method === "get" && (match = path.match(/^\/customers\/([^/]+)$/))) {
    const customer = db.customerById(match[1]);
    return customer
      ? { status: 200, data: customer }
      : { status: 404, data: { message: "Cliente não encontrado." } };
  }

  // --- Etiquetas
  if (method === "post" && path === "/labels") {
    const created = db.createLabel(
      {
        vehicleId: header(config, "vehicleId"),
        licensePlate: header(config, "licensePlate"),
      },
      body,
    );
    return created
      ? { status: 201, data: "" }
      : { status: 404, data: { message: "Veículo não encontrado." } };
  }
  if (method === "get" && path === "/labels") {
    return { status: 200, data: paginate(db.labels(params), config) };
  }
  if (method === "get" && (match = path.match(/^\/labels\/history\/([^/]+)$/))) {
    return { status: 200, data: db.labels({ EmployeeId: match[1] }) };
  }
  if (method === "get" && (match = path.match(/^\/labels\/([^/]+)\/canEdit$/))) {
    return { status: 200, data: true };
  }
  if (method === "get" && (match = path.match(/^\/labels\/([^/]+)$/))) {
    return { status: 200, data: db.labelsByVehicleId(match[1]) ?? [] };
  }

  // --- Catálogos
  if (method === "get" && path === "/brands") {
    return { status: 200, data: BRANDS };
  }
  if (method === "get" && path === "/maintenanceItems/compositions") {
    return { status: 200, data: COMPOSITIONS };
  }
  if (method === "get" && path === "/maintenanceItems/viscosities") {
    return { status: 200, data: VISCOSITIES[params.composition] ?? [] };
  }
  if (method === "get" && path === "/maintenanceItems/types") {
    return { status: 200, data: PACKAGE_TYPES };
  }
  if (method === "get" && path === "/maintenanceItems/nextChangePolicy") {
    const providedServiceId = Number(params.providedServiceId);
    const currentMileage = Number(params.currentMileage) || 0;
    const rule = nextChangeRule(providedServiceId, params.composition);
    return {
      status: 200,
      data: {
        providedServiceId,
        composition: params.composition ?? null,
        currentMileage,
        minNextChangeInKm: rule.km - 1_000,
        maxNextChangeInKm: rule.km + 1_000,
        suggestedNextChangeInKm: rule.km,
        minimumAbsoluteNextChangeInKm: currentMileage + rule.km - 1_000,
        maximumAbsoluteNextChangeInKm: currentMileage + rule.km + 1_000,
        suggestedAbsoluteNextChangeInKm: currentMileage + rule.km,
        intervalMonths: rule.months,
      },
    };
  }

  console.warn(`[mock] rota sem mock: ${method.toUpperCase()} ${path}`);
  return { status: 404, data: { message: "Rota sem mock." } };
};

export const mockAdapter: AxiosAdapter = (config) =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      const { status, data: live } = route(config);
      // Como na rede, cada resposta é uma cópia: o "banco" do mock não pode
      // vazar a própria referência para o cache, senão uma troca salva muda o
      // objeto em cache sem a tela saber e o P03 não atualiza.
      const data = live === "" || live === undefined ? live : JSON.parse(JSON.stringify(live));
      if (status >= 200 && status < 300) {
        resolve(respond(config, status, data));
      } else {
        reject(fail(config, status, data));
      }
    }, MOCK_LATENCY_MS);
  });
