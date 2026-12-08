import type { Customer } from "../api/services/customerService";
import type { Employee } from "../api/services/employeeService";
import type { Label, LabelItem } from "../api/services/labelsService";
import type { Vehicle } from "../api/services/vehiclesService";
import type { CatalogEntry, Brand } from "../api/services/catalogsService";
import { MAINTENANCE_TYPE_OPTIONS } from "../constants/maintenanceTypes";

/**
 * Base de dados em memória do modo mock, montada a partir do canvas
 * "App Parceiro". Datas são relativas a hoje, para o anel da próxima troca e
 * os filtros Hoje / 7 dias / Mês sempre mostrarem a situação pretendida.
 * O que for criado no app (etiquetas, aprovações) some ao reiniciar.
 */

const startOfToday = () => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
};

/** Data `daysAgo` dias atrás, no horário informado. */
const atDaysAgo = (daysAgo: number, hour: number, minute: number) => {
  const date = startOfToday();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hour, minute, 0, 0);
  return date;
};

const daysFromToday = (days: number) => {
  const date = startOfToday();
  date.setDate(date.getDate() + days);
  date.setHours(12, 0, 0, 0);
  return date;
};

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
  name: "Carlos Souza",
  email: "funcionario@autocenteravenida.com.br",
  isActive: true,
  hasProfilePhoto: false,
};

type Staff = { id: string; name: string; company: { id: string; name: string } };

const STAFF = {
  carlos: { id: MOCK_EMPLOYEE.id, name: MOCK_EMPLOYEE.name!, company: MOCK_COMPANY },
  ana: { id: "mock-employee-0002", name: "Ana Lima", company: MOCK_COMPANY },
  paulo: { id: "mock-employee-0003", name: "Paulo Reis", company: OTHER_COMPANY },
} satisfies Record<string, Staff>;

type StaffKey = keyof typeof STAFF;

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
  { id: 1, name: "Mineral" },
  { id: 2, name: "Semissintético" },
  { id: 3, name: "Sintético" },
];

const viscosityList = (start: number, names: string[]): CatalogEntry[] =>
  names.map((name, i) => ({ id: start + i, name }));

export const VISCOSITIES: Record<string, CatalogEntry[]> = {
  Sintético: viscosityList(10, ["0W-20", "5W-30", "5W-40", "10W-40", "15W-40"]),
  Semissintético: viscosityList(20, ["5W-30", "10W-30", "10W-40", "15W-40"]),
  Mineral: viscosityList(30, ["15W-40", "20W-50", "25W-60"]),
};

export const PACKAGE_TYPES: CatalogEntry[] = [
  { id: 1, name: "Frasco lacrado" },
  { id: 2, name: "Galão" },
  { id: 3, name: "Granel" },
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

// ------------------------------------------------------------ Sementes ---

type OilSpec = {
  brand: string;
  composition: string;
  viscosity: string;
  packageType: string;
};

const oil = (
  brand: string,
  viscosity: string,
  composition: string,
  packageType: string,
): OilSpec => ({ brand, viscosity, composition, packageType });

type LabelSeed = {
  daysAgo: number;
  time: [number, number];
  mileage: number;
  items: number[];
  by: StaffKey;
  oil: OilSpec;
};

type CustomerSeed = {
  name: string;
  cpf: string;
  phone: string;
  street: string;
  number: number;
  neighborhood: string;
  city: string;
  state: string;
  postalCode: string;
};

type VehicleSeed = {
  plate: string;
  brand: string;
  model: string;
  year: number;
  customer: CustomerSeed;
  /** 0 = aguardando aprovação da loja, 1 = aprovado. */
  approvalStatus: 0 | 1;
  /** Dias até a próxima troca do óleo; sem valor = data da etiqueta + 6 meses. */
  daysToNext?: number;
  /** Etiquetas, da mais recente para a mais antiga. */
  labels: LabelSeed[];
};

const SP = {
  city: "São Paulo",
  state: "SP",
};

const customer = (
  name: string,
  cpf: string,
  phone: string,
  street: string,
  number: number,
  neighborhood: string,
  postalCode: string,
): CustomerSeed => ({ name, cpf, phone, street, number, neighborhood, postalCode, ...SP });

/** Placas e situações do canvas (P02, P03, P08, P10). */
const SEEDS: VehicleSeed[] = [
  {
    // P02/P07: cadastro pendente. Depois de aprovado, P03/P10 em ATENÇÃO.
    plate: "RVB2E03",
    brand: "Fiat",
    model: "Argo",
    year: 2022,
    approvalStatus: 0,
    customer: customer("Marcos da Silva", "123.456.789-00", "(11) 98765-4321", "Avenida Paulista", 1000, "Bela Vista", "01310-100"),
    daysToNext: 9,
    labels: [
      { daysAgo: 171, time: [9, 20], mileage: 48_600, items: [1, 2], by: "carlos", oil: oil("Motul", "5W-30", "Sintético", "Frasco lacrado") },
      { daysAgo: 357, time: [15, 40], mileage: 38_900, items: [1, 2, 3], by: "ana", oil: oil("Motul", "5W-30", "Sintético", "Granel") },
      { daysAgo: 533, time: [10, 5], mileage: 29_400, items: [1, 2], by: "paulo", oil: oil("Mobil", "5W-30", "Sintético", "Granel") },
      { daysAgo: 707, time: [11, 30], mileage: 19_800, items: [1, 2, 4], by: "paulo", oil: oil("Mobil", "5W-30", "Sintético", "Galão") },
    ],
  },
  {
    plate: "FTR4B21",
    brand: "Volkswagen",
    model: "Gol",
    year: 2019,
    approvalStatus: 1,
    customer: customer("Juliana Prado", "234.567.890-11", "(11) 97654-3210", "Rua Augusta", 512, "Consolação", "01305-000"),
    labels: [
      { daysAgo: 0, time: [10, 15], mileage: 72_300, items: [1, 2, 3], by: "carlos", oil: oil("Motul", "5W-40", "Sintético", "Frasco lacrado") },
      { daysAgo: 183, time: [14, 10], mileage: 63_100, items: [1, 2], by: "ana", oil: oil("Motul", "5W-40", "Sintético", "Granel") },
      { daysAgo: 368, time: [9, 45], mileage: 53_800, items: [1, 2, 5], by: "carlos", oil: oil("Shell", "5W-40", "Sintético", "Galão") },
    ],
  },
  {
    plate: "QOP7H55",
    brand: "Hyundai",
    model: "HB20",
    year: 2021,
    approvalStatus: 1,
    customer: customer("Roberto Nunes", "345.678.901-22", "(11) 96543-2109", "Rua Vergueiro", 2300, "Vila Mariana", "04101-000"),
    daysToNext: 6,
    labels: [
      { daysAgo: 176, time: [8, 50], mileage: 41_700, items: [1, 2], by: "ana", oil: oil("Shell", "0W-20", "Sintético", "Frasco lacrado") },
      { daysAgo: 359, time: [16, 20], mileage: 32_400, items: [1, 2, 3], by: "carlos", oil: oil("Shell", "0W-20", "Sintético", "Granel") },
    ],
  },
  {
    plate: "GHK2J09",
    brand: "Chevrolet",
    model: "Onix",
    year: 2020,
    approvalStatus: 1,
    customer: customer("Fernanda Costa", "456.789.012-33", "(11) 95432-1098", "Avenida Rebouças", 1450, "Pinheiros", "05402-000"),
    daysToNext: -12,
    labels: [
      { daysAgo: 194, time: [17, 30], mileage: 88_200, items: [1, 2], by: "paulo", oil: oil("Lubrax", "15W-40", "Semissintético", "Granel") },
      { daysAgo: 380, time: [11, 15], mileage: 81_000, items: [1, 2, 8], by: "ana", oil: oil("Lubrax", "15W-40", "Semissintético", "Galão") },
    ],
  },
  {
    plate: "HJK5L78",
    brand: "Honda",
    model: "Civic",
    year: 2020,
    approvalStatus: 1,
    customer: customer("Lucas Martins", "567.890.123-44", "(11) 94321-0987", "Rua Domingos de Morais", 88, "Vila Mariana", "04010-000"),
    daysToNext: 1,
    labels: [
      { daysAgo: 181, time: [13, 5], mileage: 97_400, items: [1, 2, 6], by: "carlos", oil: oil("Castrol", "5W-30", "Sintético", "Frasco lacrado") },
      { daysAgo: 362, time: [10, 40], mileage: 87_900, items: [1, 2, 7], by: "paulo", oil: oil("Castrol", "5W-30", "Sintético", "Granel") },
    ],
  },
  {
    // Carro cadastrado e aprovado, mas sem nenhuma troca registrada.
    plate: "MCK0A00",
    brand: "Toyota",
    model: "Corolla",
    year: 2024,
    approvalStatus: 1,
    customer: customer("Ricardo Alves", "678.901.234-55", "(11) 93210-9876", "Rua Oscar Freire", 730, "Jardins", "01426-001"),
    labels: [],
  },
  // --- Etiquetas de hoje e de ontem do P08.
  {
    plate: "KLM3C45",
    brand: "Renault",
    model: "Kwid",
    year: 2021,
    approvalStatus: 1,
    customer: customer("Patrícia Souza", "789.012.345-66", "(11) 92109-8765", "Rua da Consolação", 340, "Centro", "01302-000"),
    labels: [
      { daysAgo: 0, time: [11, 42], mileage: 35_800, items: [1, 2], by: "carlos", oil: oil("Mobil", "5W-30", "Sintético", "Frasco lacrado") },
      { daysAgo: 185, time: [9, 10], mileage: 26_100, items: [1, 2], by: "ana", oil: oil("Mobil", "5W-30", "Sintético", "Granel") },
    ],
  },
  {
    plate: "PQR8D12",
    brand: "Jeep",
    model: "Renegade",
    year: 2022,
    approvalStatus: 1,
    customer: customer("Bruno Oliveira", "890.123.456-77", "(11) 91098-7654", "Rua Teodoro Sampaio", 1200, "Pinheiros", "05406-000"),
    labels: [
      { daysAgo: 0, time: [8, 50], mileage: 44_100, items: [1, 2], by: "ana", oil: oil("Petronas", "0W-20", "Sintético", "Frasco lacrado") },
    ],
  },
  {
    plate: "JKS4F88",
    brand: "Nissan",
    model: "Kicks",
    year: 2023,
    approvalStatus: 1,
    customer: customer("Camila Ferreira", "901.234.567-88", "(11) 90987-6543", "Rua Cardeal Arcoverde", 860, "Pinheiros", "05407-002"),
    labels: [
      { daysAgo: 1, time: [17, 30], mileage: 28_900, items: [1, 2], by: "ana", oil: oil("Ipiranga", "15W-40", "Mineral", "Granel") },
    ],
  },
  {
    plate: "BRA2E19",
    brand: "Volkswagen",
    model: "Polo",
    year: 2019,
    approvalStatus: 1,
    customer: customer("Ana Paula Ribeiro", "012.345.678-99", "(11) 99876-5432", "Rua Haddock Lobo", 595, "Cerqueira César", "01414-001"),
    labels: [
      { daysAgo: 1, time: [14, 5], mileage: 104_300, items: [1, 2, 4], by: "carlos", oil: oil("Motul", "5W-30", "Sintético", "Galão") },
      { daysAgo: 186, time: [10, 50], mileage: 95_000, items: [1, 2], by: "carlos", oil: oil("Motul", "5W-30", "Sintético", "Granel") },
    ],
  },
];

// --- Demais carros atendidos pela loja, para encher Hoje / 7 dias / Mês e
// os números do Perfil. Gerados de forma determinística.

const FILLER_CARS = [
  { brand: "Fiat", model: "Mobi", year: 2021 },
  { brand: "Chevrolet", model: "Tracker", year: 2022 },
  { brand: "Volkswagen", model: "T-Cross", year: 2023 },
  { brand: "Toyota", model: "Yaris", year: 2021 },
  { brand: "Hyundai", model: "Creta", year: 2022 },
  { brand: "Renault", model: "Sandero", year: 2019 },
  { brand: "Fiat", model: "Strada", year: 2024 },
  { brand: "Ford", model: "Ka", year: 2020 },
  { brand: "Honda", model: "HR-V", year: 2023 },
  { brand: "Nissan", model: "Versa", year: 2021 },
];

const FILLER_NAMES = [
  "Beatriz Lima",
  "Rafael Gomes",
  "Mariana Duarte",
  "Thiago Rocha",
  "Larissa Mendes",
  "Gustavo Freitas",
  "Aline Barbosa",
  "Felipe Cardoso",
  "Vanessa Moura",
  "André Teixeira",
  "Priscila Araújo",
];

const FILLER_OILS: OilSpec[] = [
  oil("Mobil", "5W-30", "Sintético", "Frasco lacrado"),
  oil("Shell", "0W-20", "Sintético", "Granel"),
  oil("Lubrax", "15W-40", "Semissintético", "Granel"),
  oil("Motul", "5W-40", "Sintético", "Galão"),
  oil("Ipiranga", "20W-50", "Mineral", "Granel"),
  oil("Castrol", "10W-40", "Semissintético", "Frasco lacrado"),
];

const FILLER_ITEMS = [[1, 2], [1, 2, 3], [1, 2], [1, 2, 4], [1, 2, 5], [1, 2, 3, 4]];
const FILLER_PREFIXES = ["QRT", "MNB", "LKP", "DSA", "TVE", "GHT", "PLO", "ZXC"];

/** 13 trocas entre 2 e 6 dias atrás e 46 entre 7 e 29 dias atrás. */
const FILLER_COUNT = 59;

const pad = (value: number, size: number) => value.toString().padStart(size, "0");

const fillerSeed = (i: number): VehicleSeed => {
  const daysAgo = i < 13 ? 2 + (i % 5) : 7 + ((i - 13) % 23);
  const base = 22_000 + ((i * 7_919) % 90_000);
  const recentBy: StaffKey = i % 6 === 0 ? "carlos" : "ana";
  const digit = i % 10;
  const letter = String.fromCharCode(65 + ((i * 5) % 26));
  const tail = (11 + i * 3) % 100;
  return {
    plate: `${FILLER_PREFIXES[i % FILLER_PREFIXES.length]}${digit}${letter}${pad(tail, 2)}`,
    ...FILLER_CARS[i % FILLER_CARS.length],
    approvalStatus: 1,
    customer: customer(
      FILLER_NAMES[i % FILLER_NAMES.length],
      `${pad(100 + i, 3)}.${pad((321 + i * 7) % 1000, 3)}.${pad((654 + i * 13) % 1000, 3)}-${pad((10 + i) % 100, 2)}`,
      `(11) 9${pad((8100 + i * 37) % 10_000, 4)}-${pad((4200 + i * 53) % 10_000, 4)}`,
      "Rua Bela Cintra",
      100 + i * 11,
      "Consolação",
      "01415-000",
    ),
    labels: [0, 1, 2, 3].map((j) => ({
      daysAgo: daysAgo + j * (180 + ((i + j) % 9)),
      time: [8 + ((i + j * 3) % 10), (i * 13 + j * 7) % 60] as [number, number],
      mileage: base - j * 9_600,
      items: FILLER_ITEMS[(i + j) % FILLER_ITEMS.length],
      by: j === 0 ? recentBy : (i + j) % 3 === 0 ? "ana" : "carlos",
      oil: FILLER_OILS[(i + j) % FILLER_OILS.length],
    })),
  };
};

// ------------------------------------------------------------ Montagem ---

type VehicleRecord = {
  vehicle: Vehicle;
  customer: Customer;
};

/** Veículos cadastrados, pela placa. */
const vehicles = new Map<string, VehicleRecord>();

/** Etiquetas de placas sem cadastro (P06), guardadas até o dono se cadastrar. */
const orphanLabels = new Map<string, Label[]>();

const buildItem = (
  labelId: string,
  serviceId: number,
  spec: OilSpec,
  createdAt: Date,
  mileage: number,
  overrides: { nextOilDate?: Date; nextChangeInKm?: number } = {},
): LabelItem => {
  const rule = nextChangeRule(serviceId, spec.composition);
  const nextDate =
    serviceId <= 2 && overrides.nextOilDate
      ? overrides.nextOilDate
      : addMonths(createdAt, rule.months);
  const nextKm = overrides.nextChangeInKm ?? mileage + rule.km;
  const isExpired = nextDate.getTime() < Date.now();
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
    brand: spec.brand,
    specification: `${spec.viscosity} ${spec.composition}`,
    viscosity: spec.viscosity,
    composition: spec.composition,
    packageType: spec.packageType,
    isExpired,
    status: isExpired ? "Expired" : "Reviewed",
  };
};

const buildRecord = (seed: VehicleSeed): VehicleRecord => {
  const vehicleId = nextId("vehicle");
  const customerId = nextId("customer");
  const approved = seed.approvalStatus === 1;

  const labels: Label[] = seed.labels.map((labelSeed, index) => {
    const labelId = nextId("label");
    const staff = STAFF[labelSeed.by];
    const createdAt = atDaysAgo(labelSeed.daysAgo, ...labelSeed.time);
    const nextOilDate =
      index === 0 && seed.daysToNext !== undefined
        ? daysFromToday(seed.daysToNext)
        : undefined;
    return {
      id: labelId,
      vehicleId,
      employeeId: staff.id,
      companyId: staff.company.id,
      vehicleLicensePlate: seed.plate,
      employeeName: staff.name,
      companyName: staff.company.name,
      createdAt: createdAt.toISOString(),
      mileage: labelSeed.mileage,
      itemsApplied: labelSeed.items.map((serviceId) =>
        buildItem(labelId, serviceId, labelSeed.oil, createdAt, labelSeed.mileage, {
          nextOilDate,
        }),
      ),
    };
  });

  const latest = labels[0];
  const createdAt = atDaysAgo(approved ? 760 : 3, 10, 0).toISOString();
  const vehicle: Vehicle = {
    id: vehicleId,
    customerId,
    licensePlate: seed.plate,
    brand: seed.brand,
    model: seed.model,
    year: seed.year,
    currentMileage: latest?.mileage ?? null,
    approvalStatus: seed.approvalStatus,
    approvalStatusDescription: approved ? "Approved" : "WaitingApproval",
    approvedByEmployeeId: approved ? MOCK_EMPLOYEE.id : null,
    approvalDate: approved ? atDaysAgo(750, 10, 0).toISOString() : null,
    createdAt,
    lastEvaluationDate: latest?.createdAt ?? null,
    lastEvaluationMileage: latest?.mileage ?? null,
    isMain: true,
    labels,
  };

  const customerRecord: Customer = {
    id: customerId,
    name: seed.customer.name,
    email: `${seed.customer.name.split(" ")[0].toLowerCase()}@email.com`,
    phoneNumber: seed.customer.phone,
    cpf: seed.customer.cpf,
    isActive: approved,
    approvalStatus: seed.approvalStatus,
    approvalStatusDescription: vehicle.approvalStatusDescription,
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

  return { vehicle, customer: customerRecord };
};

const ensureSeeded = () => {
  if (vehicles.size > 0) return;
  SEEDS.forEach((seed) => vehicles.set(seed.plate, buildRecord(seed)));
  for (let i = 0; i < FILLER_COUNT; i++) {
    const seed = fillerSeed(i);
    if (!vehicles.has(seed.plate)) vehicles.set(seed.plate, buildRecord(seed));
  }
};

const findByVehicleId = (vehicleId: string) => {
  ensureSeeded();
  return [...vehicles.values()].find((r) => r.vehicle.id === vehicleId) ?? null;
};

// ------------------------------------------------------------- Consultas ---

export type LabelsFilter = {
  EmployeeId?: string;
  CompanyId?: string;
  VehicleId?: string;
  LicensePlate?: string;
  DateFrom?: string;
  DateTo?: string;
};

export type CreateLabelBody = {
  companyId?: string;
  employeeId?: string;
  mileage: number;
  itemsApplied: {
    maintenanceType: number;
    brand?: string;
    composition?: string;
    viscosity?: string;
    type?: string;
    nextChangeInKm?: number;
  }[];
};

export type ApproveVehicleBody = {
  licensePlate?: string;
  brand?: string;
  model?: string;
  year?: number;
};

const byNewest = (a: Label, b: Label) =>
  new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();

export const db = {
  /** Só placas cadastradas; as demais respondem 404 (P06). */
  vehicleByPlate(plate: string): Vehicle | null {
    ensureSeeded();
    return vehicles.get(plate)?.vehicle ?? null;
  },

  customerById(customerId: string): Customer | null {
    ensureSeeded();
    for (const record of vehicles.values()) {
      if (record.customer.id === customerId) {
        return {
          ...record.customer,
          vehicles: [{ ...record.vehicle, labels: [] }],
        };
      }
    }
    return null;
  },

  labelsByVehicleId(vehicleId: string): Label[] | null {
    return findByVehicleId(vehicleId)?.vehicle.labels ?? null;
  },

  labels(filter: LabelsFilter): Label[] {
    ensureSeeded();
    const from = filter.DateFrom ? new Date(filter.DateFrom).getTime() : -Infinity;
    const to = filter.DateTo ? new Date(filter.DateTo).getTime() : Infinity;
    const plate = filter.LicensePlate?.toUpperCase();
    return [
      ...[...vehicles.values()].flatMap((record) => record.vehicle.labels),
      ...[...orphanLabels.values()].flat(),
    ]
      .filter((label) => !filter.EmployeeId || label.employeeId === filter.EmployeeId)
      .filter((label) => !filter.CompanyId || label.companyId === filter.CompanyId)
      .filter((label) => !filter.VehicleId || label.vehicleId === filter.VehicleId)
      .filter((label) => !plate || label.vehicleLicensePlate === plate)
      .filter((label) => {
        const time = new Date(label.createdAt).getTime();
        return time >= from && time <= to;
      })
      .sort(byNewest);
  },

  /**
   * Cria a etiqueta no veículo cadastrado ou, sem cadastro (P06), guarda na
   * placa. Devolve false se nenhum dos dois for informado.
   */
  createLabel(
    target: { vehicleId?: string; licensePlate?: string },
    body: CreateLabelBody,
  ): boolean {
    ensureSeeded();
    const record = target.vehicleId ? findByVehicleId(target.vehicleId) : null;
    const plate = record?.vehicle.licensePlate ?? target.licensePlate?.toUpperCase();
    if (!plate) return false;

    const labelId = nextId("label");
    const createdAt = new Date();
    const first = body.itemsApplied[0];
    const spec: OilSpec = {
      brand: first?.brand ?? "",
      composition: first?.composition ?? "",
      viscosity: first?.viscosity ?? "",
      packageType: first?.type ?? "",
    };
    const label: Label = {
      id: labelId,
      vehicleId: record?.vehicle.id ?? "",
      employeeId: MOCK_EMPLOYEE.id,
      companyId: MOCK_COMPANY.id,
      vehicleLicensePlate: plate,
      employeeName: MOCK_EMPLOYEE.name,
      companyName: MOCK_COMPANY.name,
      createdAt: createdAt.toISOString(),
      mileage: body.mileage,
      // Óleo do motor primeiro: as telas leem a especificação do primeiro item.
      itemsApplied: [...body.itemsApplied]
        .sort((a, b) => a.maintenanceType - b.maintenanceType)
        .map((item) =>
          buildItem(labelId, item.maintenanceType, spec, createdAt, body.mileage, {
            nextChangeInKm: item.nextChangeInKm,
          }),
        ),
    };

    if (record) {
      record.vehicle.labels = [label, ...record.vehicle.labels];
      record.vehicle.currentMileage = body.mileage;
      record.vehicle.lastEvaluationDate = label.createdAt;
      record.vehicle.lastEvaluationMileage = body.mileage;
    } else {
      orphanLabels.set(plate, [label, ...(orphanLabels.get(plate) ?? [])]);
    }
    return true;
  },

  /** P07: a loja aprova o cliente e pode corrigir os dados do carro. */
  approveVehicle(vehicleId: string, body: ApproveVehicleBody): Vehicle | null {
    const record = findByVehicleId(vehicleId);
    if (!record) return null;
    const oldPlate = record.vehicle.licensePlate;
    const newPlate = body.licensePlate?.toUpperCase() || oldPlate;
    if (newPlate !== oldPlate && vehicles.has(newPlate)) return null;

    const now = new Date().toISOString();
    record.vehicle = {
      ...record.vehicle,
      licensePlate: newPlate,
      brand: body.brand?.trim() || record.vehicle.brand,
      model: body.model?.trim() || record.vehicle.model,
      year: body.year || record.vehicle.year,
      approvalStatus: 1,
      approvalStatusDescription: "Approved",
      approvedByEmployeeId: MOCK_EMPLOYEE.id,
      approvalDate: now,
      labels: record.vehicle.labels.map((label) => ({
        ...label,
        vehicleLicensePlate: newPlate,
      })),
    };
    record.customer = {
      ...record.customer,
      isActive: true,
      approvalStatus: 1,
      approvalStatusDescription: "Approved",
    };
    vehicles.delete(oldPlate);
    vehicles.set(newPlate, record);
    return record.vehicle;
  },
};
