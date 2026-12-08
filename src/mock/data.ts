import type { Customer } from "../api/services/customerService";
import type { Employee } from "../api/services/employeeService";
import type { Label, LabelItem, LabelLookup } from "../api/services/labelsService";
import type { Vehicle } from "../api/services/vehiclesService";
import type { CatalogEntry, Brand } from "../api/services/catalogsService";
import { MAINTENANCE_TYPE_OPTIONS } from "../constants/maintenanceTypes";

/**
 * Base de dados em memória do modo mock. Datas são relativas a hoje, para o
 * anel da próxima troca sempre mostrar a situação pretendida de cada placa.
 * Etiquetas novas (Nova etiqueta) entram aqui e somem ao reiniciar o app.
 */

const DAY = 24 * 60 * 60 * 1000;
const daysFromNow = (days: number) => new Date(Date.now() + days * DAY);

let idSeq = 0;
const nextId = (prefix: string) =>
  `${prefix}-${(++idSeq).toString().padStart(4, "0")}`;

// ---------------------------------------------------------------- Pessoas ---

export const MOCK_TOKEN = "mock-token";

export const MOCK_COMPANY = {
  id: "mock-company-0001",
  name: "Auto Center Avenida",
};

const OTHER_COMPANY = {
  id: "mock-company-0002",
  name: "Troca Rápida Norte",
};

export const MOCK_EMPLOYEE: Employee = {
  id: "mock-employee-0001",
  companyId: MOCK_COMPANY.id,
  companyName: MOCK_COMPANY.name,
  name: "Carlos Mendes",
  email: "carlos.mendes@autocenteravenida.com.br",
  isActive: true,
  hasProfilePhoto: false,
};

const OTHER_EMPLOYEE = {
  id: "mock-employee-0002",
  name: "Juliana Rocha",
};

// -------------------------------------------------------------- Catálogos ---

export const BRANDS: Brand[] = [
  "Castrol",
  "Ipiranga",
  "Lubrax",
  "Mobil",
  "Motul",
  "Petronas",
  "Shell",
].map((name, index) => ({ id: `brand-${index + 1}`, name }));

export const COMPOSITIONS: CatalogEntry[] = [
  { id: 1, name: "Sintético" },
  { id: 2, name: "Semissintético" },
  { id: 3, name: "Mineral" },
];

export const VISCOSITIES: Record<string, CatalogEntry[]> = {
  Sintético: ["0W-20", "5W-30", "5W-40"].map((name, i) => ({ id: 10 + i, name })),
  Semissintético: ["10W-30", "10W-40", "15W-40"].map((name, i) => ({ id: 20 + i, name })),
  Mineral: ["15W-40", "20W-50"].map((name, i) => ({ id: 30 + i, name })),
};

export const PACKAGE_TYPES: CatalogEntry[] = [
  { id: 1, name: "Granel" },
  { id: 2, name: "Frasco 1 L" },
  { id: 3, name: "Galão 4 L" },
];

/** Intervalo de troca de cada item (KM e meses). */
const ITEM_RULES: Record<number, { km: number; months: number }> = {
  1: { km: 10_000, months: 6 }, // Óleo do motor (varia com a composição)
  2: { km: 10_000, months: 6 }, // Filtro de óleo
  3: { km: 15_000, months: 12 }, // Filtro de ar
  4: { km: 20_000, months: 12 }, // Filtro de combustível
  5: { km: 15_000, months: 12 }, // Filtro de cabine
  6: { km: 40_000, months: 24 }, // Óleo do câmbio
  7: { km: 40_000, months: 24 }, // Arrefecimento
  8: { km: 30_000, months: 12 }, // Óleo de freio
};

const OIL_KM_BY_COMPOSITION: Record<string, number> = {
  Sintético: 10_000,
  Semissintético: 7_000,
  Mineral: 5_000,
};

export const nextChangeRule = (providedServiceId: number, composition?: string) => {
  const rule = ITEM_RULES[providedServiceId] ?? { km: 10_000, months: 6 };
  if (providedServiceId === 1 && composition && OIL_KM_BY_COMPOSITION[composition]) {
    return { ...rule, km: OIL_KM_BY_COMPOSITION[composition] };
  }
  return rule;
};

const addMonths = (date: Date, months: number) => {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
};

// -------------------------------------------------------------- Veículos ---

type OilSpec = {
  brand: string;
  composition: string;
  viscosity: string;
  packageType: string;
};

type VehicleSeed = {
  plate: string;
  brand: string;
  model: string;
  year: number;
  customer: {
    name: string;
    email: string;
    phone: string;
    street: string;
    number: number;
    neighborhood: string;
    city: string;
    state: string;
    postalCode: string;
  };
  oil: OilSpec;
  /** Dias até a próxima troca do óleo. null = nenhuma etiqueta (sem registro). */
  daysToNext: number | null;
  /** KM da etiqueta mais recente. */
  lastMileage: number;
  /** Itens de cada etiqueta, da mais recente para a mais antiga. */
  labels: number[][];
  /** Índices (da mais recente) das etiquetas feitas na outra loja. */
  otherStore?: number[];
};

const MOBIL: OilSpec = { brand: "Mobil", composition: "Sintético", viscosity: "5W-30", packageType: "Granel" };

const SEEDS: VehicleSeed[] = [
  {
    plate: "RVB2E03",
    brand: "Fiat",
    model: "Argo",
    year: 2022,
    customer: {
      name: "Marcos da Silva",
      email: "marcos.silva@email.com",
      phone: "(11) 98765-4321",
      street: "Avenida Paulista",
      number: 1000,
      neighborhood: "Bela Vista",
      city: "São Paulo",
      state: "SP",
      postalCode: "01310-100",
    },
    oil: MOBIL,
    daysToNext: 4,
    lastMileage: 48_600,
    labels: [[1, 2, 3, 4, 5, 6, 7, 8], [1, 2, 3], [1, 2], [1, 2, 4]],
    otherStore: [2, 3],
  },
  {
    plate: "ABC1234",
    brand: "Chevrolet",
    model: "Onix",
    year: 2021,
    customer: {
      name: "João Pereira",
      email: "joao.pereira@email.com",
      phone: "(11) 97654-3210",
      street: "Rua Augusta",
      number: 512,
      neighborhood: "Consolação",
      city: "São Paulo",
      state: "SP",
      postalCode: "01305-000",
    },
    oil: { brand: "Shell", composition: "Sintético", viscosity: "0W-20", packageType: "Frasco 1 L" },
    daysToNext: 32,
    lastMileage: 61_250,
    labels: [[1, 2, 5], [1, 2], [1, 2, 3]],
  },
  {
    plate: "QWE4R56",
    brand: "Hyundai",
    model: "HB20",
    year: 2023,
    customer: {
      name: "Fernanda Costa",
      email: "fernanda.costa@email.com",
      phone: "(11) 96543-2109",
      street: "Rua Vergueiro",
      number: 2300,
      neighborhood: "Vila Mariana",
      city: "São Paulo",
      state: "SP",
      postalCode: "04101-000",
    },
    oil: { brand: "Lubrax", composition: "Semissintético", viscosity: "10W-40", packageType: "Granel" },
    daysToNext: 1,
    lastMileage: 22_900,
    labels: [[1, 2], [1, 2, 3]],
  },
  {
    plate: "FGH5J67",
    brand: "Honda",
    model: "Civic",
    year: 2020,
    customer: {
      name: "Lucas Martins",
      email: "lucas.martins@email.com",
      phone: "(11) 95432-1098",
      street: "Avenida Rebouças",
      number: 1450,
      neighborhood: "Pinheiros",
      city: "São Paulo",
      state: "SP",
      postalCode: "05402-000",
    },
    oil: { brand: "Castrol", composition: "Sintético", viscosity: "5W-40", packageType: "Galão 4 L" },
    daysToNext: 0,
    lastMileage: 87_400,
    labels: [[1, 2, 6], [1, 2], [1, 2, 7]],
    otherStore: [2],
  },
  {
    plate: "BRA2E19",
    brand: "Volkswagen",
    model: "Gol",
    year: 2019,
    customer: {
      name: "Ana Paula Ribeiro",
      email: "ana.ribeiro@email.com",
      phone: "(11) 94321-0987",
      street: "Rua Domingos de Morais",
      number: 88,
      neighborhood: "Vila Mariana",
      city: "São Paulo",
      state: "SP",
      postalCode: "04010-000",
    },
    oil: { brand: "Ipiranga", composition: "Mineral", viscosity: "20W-50", packageType: "Granel" },
    daysToNext: -12,
    lastMileage: 104_300,
    labels: [[1, 2], [1, 2, 8], [1, 2]],
    otherStore: [1],
  },
  {
    plate: "MCK0A00",
    brand: "Toyota",
    model: "Corolla",
    year: 2024,
    customer: {
      name: "Ricardo Alves",
      email: "ricardo.alves@email.com",
      phone: "(11) 93210-9876",
      street: "Rua Oscar Freire",
      number: 730,
      neighborhood: "Jardins",
      city: "São Paulo",
      state: "SP",
      postalCode: "01426-001",
    },
    oil: { brand: "Petronas", composition: "Sintético", viscosity: "0W-20", packageType: "Frasco 1 L" },
    daysToNext: null,
    lastMileage: 8_200,
    labels: [],
  },
];

/** Carros usados para gerar um veículo para qualquer outra placa digitada. */
const GENERATED_MODELS = [
  { brand: "Renault", model: "Kwid", year: 2021 },
  { brand: "Jeep", model: "Renegade", year: 2022 },
  { brand: "Nissan", model: "Kicks", year: 2023 },
  { brand: "Ford", model: "Ka", year: 2020 },
  { brand: "Fiat", model: "Strada", year: 2024 },
];
const GENERATED_NAMES = [
  "Patrícia Souza",
  "Bruno Oliveira",
  "Camila Ferreira",
  "Rafael Gomes",
  "Beatriz Lima",
];

const hashPlate = (plate: string) =>
  plate.split("").reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0, 7);

const generatedSeed = (plate: string): VehicleSeed => {
  const h = hashPlate(plate);
  const car = GENERATED_MODELS[h % GENERATED_MODELS.length];
  const name = GENERATED_NAMES[(h >> 3) % GENERATED_NAMES.length];
  return {
    plate,
    ...car,
    customer: {
      name,
      email: `${name.split(" ")[0].toLowerCase()}@email.com`,
      phone: "(11) 91234-5678",
      street: "Rua da Consolação",
      number: 100 + (h % 900),
      neighborhood: "Centro",
      city: "São Paulo",
      state: "SP",
      postalCode: "01302-000",
    },
    oil: MOBIL,
    daysToNext: 60,
    lastMileage: 30_000 + (h % 40) * 1_000,
    labels: [[1, 2], [1, 2, 3]],
  };
};

// ------------------------------------------------------------ Montagem ---

type VehicleRecord = {
  vehicle: Vehicle;
  customer: Customer;
};

const vehicles = new Map<string, VehicleRecord>();

const buildItem = (
  labelId: string,
  serviceId: number,
  oil: OilSpec,
  createdAt: Date,
  mileage: number,
  nextOilDate?: Date,
): LabelItem => {
  const rule = nextChangeRule(serviceId, oil.composition);
  const nextDate =
    serviceId <= 2 && nextOilDate ? nextOilDate : addMonths(createdAt, rule.months);
  const nextKm = mileage + rule.km;
  return {
    id: nextId("item"),
    labelId,
    providedServiceId: serviceId,
    maintenanceTypeName:
      MAINTENANCE_TYPE_OPTIONS.find((o) => o.value === serviceId)?.label ?? null,
    lastChangeDate: createdAt.toISOString(),
    lastChangeInKm: mileage,
    nextChangeDate: nextDate.toISOString(),
    nextChangeInKm: nextKm,
    brand: oil.brand,
    specification: `${oil.viscosity} ${oil.composition}`,
    viscosity: oil.viscosity,
    composition: oil.composition,
    packageType: oil.packageType,
    isExpired: nextDate.getTime() < Date.now(),
    status: nextDate.getTime() < Date.now() ? "Vencido" : "Em dia",
  };
};

const buildRecord = (seed: VehicleSeed): VehicleRecord => {
  const vehicleId = nextId("vehicle");
  const customerId = nextId("customer");

  const labels: Label[] = seed.labels.map((itemIds, index) => {
    const labelId = nextId("label");
    // A mais recente fica a ~6 meses da próxima troca; as anteriores, a cada
    // ~6 meses para trás (com pequena variação, para não parecer gerado).
    const daysToNext = seed.daysToNext ?? 90;
    const createdAt = daysFromNow(daysToNext - 182 - index * (178 + (index % 2) * 9));
    createdAt.setHours(9 + ((index * 3) % 8), 10 + ((index * 17) % 45), 0, 0);
    const mileage = seed.lastMileage - index * (9_400 + (index % 2) * 600);
    const fromOther = seed.otherStore?.includes(index) ?? false;
    const nextOilDate = index === 0 && seed.daysToNext !== null ? daysFromNow(seed.daysToNext) : undefined;
    return {
      id: labelId,
      vehicleId,
      employeeId: fromOther ? OTHER_EMPLOYEE.id : MOCK_EMPLOYEE.id,
      companyId: fromOther ? OTHER_COMPANY.id : MOCK_COMPANY.id,
      vehicleLicensePlate: seed.plate,
      employeeName: fromOther ? OTHER_EMPLOYEE.name : MOCK_EMPLOYEE.name,
      companyName: fromOther ? OTHER_COMPANY.name : MOCK_COMPANY.name,
      createdAt: createdAt.toISOString(),
      mileage,
      itemsApplied: itemIds.map((serviceId) =>
        buildItem(labelId, serviceId, seed.oil, createdAt, mileage, nextOilDate),
      ),
    };
  });

  const latest = labels[0];
  const vehicle: Vehicle = {
    id: vehicleId,
    customerId,
    licensePlate: seed.plate,
    brand: seed.brand,
    model: seed.model,
    year: seed.year,
    currentMileage: seed.lastMileage,
    approvalStatus: 1,
    approvalStatusDescription: "Aprovado",
    approvedByEmployeeId: MOCK_EMPLOYEE.id,
    approvalDate: daysFromNow(-400).toISOString(),
    createdAt: daysFromNow(-420).toISOString(),
    lastEvaluationDate: latest?.createdAt ?? null,
    lastEvaluationMileage: latest?.mileage ?? null,
    isMain: true,
    labels,
  };

  const customer: Customer = {
    id: customerId,
    name: seed.customer.name,
    email: seed.customer.email,
    phoneNumber: seed.customer.phone,
    isActive: true,
    approvalStatus: 1,
    approvalStatusDescription: "Aprovado",
    hasProfilePhoto: false,
    lastCompany: { id: MOCK_COMPANY.id, name: MOCK_COMPANY.name },
    vehicles: [],
    address: {
      id: nextId("address"),
      postalCode: seed.customer.postalCode,
      street: seed.customer.street,
      number: seed.customer.number,
      additionalInfo: "",
      neighborhood: seed.customer.neighborhood,
      city: seed.customer.city,
      state: seed.customer.state,
    },
  };

  return { vehicle, customer };
};

const ensureSeeded = () => {
  if (vehicles.size > 0) return;
  SEEDS.forEach((seed) => vehicles.set(seed.plate, buildRecord(seed)));
};

// ------------------------------------------------------------- Consultas ---

const withVehicles = (record: VehicleRecord): Customer => ({
  ...record.customer,
  vehicles: [{ ...record.vehicle, labels: [] }],
});

export const db = {
  /** Qualquer placa válida devolve um veículo (as desconhecidas são geradas). */
  vehicleByPlate(plate: string): Vehicle {
    ensureSeeded();
    let record = vehicles.get(plate);
    if (!record) {
      record = buildRecord(generatedSeed(plate));
      vehicles.set(plate, record);
    }
    return record.vehicle;
  },

  customerById(customerId: string): Customer | null {
    ensureSeeded();
    for (const record of vehicles.values()) {
      if (record.customer.id === customerId) return withVehicles(record);
    }
    return null;
  },

  labelsByVehicleId(vehicleId: string): Label[] | null {
    ensureSeeded();
    for (const record of vehicles.values()) {
      if (record.vehicle.id === vehicleId) return record.vehicle.labels;
    }
    return null;
  },

  allLabels(): { label: Label; record: VehicleRecord }[] {
    ensureSeeded();
    return [...vehicles.values()]
      .flatMap((record) => record.vehicle.labels.map((label) => ({ label, record })))
      .sort(
        (a, b) =>
          new Date(b.label.createdAt).getTime() - new Date(a.label.createdAt).getTime(),
      );
  },

  lookup(employeeId?: string, licensePlate?: string): LabelLookup[] {
    return db
      .allLabels()
      .filter(({ label }) => !employeeId || label.employeeId === employeeId)
      .filter(({ label }) => !licensePlate || label.vehicleLicensePlate === licensePlate)
      .map(({ label, record }) => {
        const created = new Date(label.createdAt);
        return {
          labelId: label.id,
          customerName: record.customer.name,
          vehicleName: `${record.vehicle.brand} ${record.vehicle.model} ${record.vehicle.year}`,
          licensePlate: label.vehicleLicensePlate,
          employeeName: label.employeeName,
          generatedDate: created.toLocaleDateString("pt-BR"),
          generatedTime: created.toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          totalLabels: record.vehicle.labels.length,
        };
      });
  },

  createLabel(
    vehicleId: string,
    body: {
      companyId?: string;
      employeeId?: string;
      mileage: number;
      itemsApplied: {
        maintenanceType: number;
        brand?: string;
        composition?: string;
        viscosity?: string;
        type?: string;
      }[];
    },
  ): boolean {
    ensureSeeded();
    const record = [...vehicles.values()].find((r) => r.vehicle.id === vehicleId);
    if (!record) return false;

    const labelId = nextId("label");
    const createdAt = new Date();
    const first = body.itemsApplied[0];
    const oil: OilSpec = {
      brand: first?.brand ?? "",
      composition: first?.composition ?? "",
      viscosity: first?.viscosity ?? "",
      packageType: first?.type ?? "",
    };
    const label: Label = {
      id: labelId,
      vehicleId,
      employeeId: MOCK_EMPLOYEE.id,
      companyId: MOCK_COMPANY.id,
      vehicleLicensePlate: record.vehicle.licensePlate,
      employeeName: MOCK_EMPLOYEE.name,
      companyName: MOCK_COMPANY.name,
      createdAt: createdAt.toISOString(),
      mileage: body.mileage,
      // Óleo do motor primeiro: o Painel lê a especificação do primeiro item.
      itemsApplied: [...body.itemsApplied]
        .sort((a, b) => a.maintenanceType - b.maintenanceType)
        .map((item) =>
          buildItem(labelId, item.maintenanceType, oil, createdAt, body.mileage),
        ),
    };
    record.vehicle.labels = [label, ...record.vehicle.labels];
    record.vehicle.currentMileage = body.mileage;
    record.vehicle.lastEvaluationDate = label.createdAt;
    record.vehicle.lastEvaluationMileage = body.mileage;
    return true;
  },
};
