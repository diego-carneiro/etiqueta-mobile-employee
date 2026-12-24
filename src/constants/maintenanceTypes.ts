import type { LabelItem } from "@/src/api/services/labelsService";

/**
 * MaintenanceItemTypeEnum do backend (GET /reference-data/enums/maintenanceItemType).
 * O mesmo número vai em `itemsApplied[].maintenanceType` (POST /labels) e volta
 * em `itemsApplied[].providedServiceId`.
 */
export const MaintenanceItemType = {
  EngineOil: 1,
  OilFilter: 2,
  GearboxOil: 3,
  SteeringFluid: 4,
  BrakeFluid: 5,
  CoolantLiquid: 6,
  AirFilter: 7,
  FuelFilter: 8,
  CabinFilter: 9,
  DifferentialOil: 10,
  TransferCaseOil: 11,
} as const;

/** Nome em português de cada item do enum. */
export const MAINTENANCE_TYPE_NAMES: Record<number, string> = {
  [MaintenanceItemType.EngineOil]: "Óleo do motor",
  [MaintenanceItemType.OilFilter]: "Filtro de óleo",
  [MaintenanceItemType.GearboxOil]: "Óleo do câmbio",
  [MaintenanceItemType.SteeringFluid]: "Fluido de direção",
  [MaintenanceItemType.BrakeFluid]: "Fluido de freio",
  [MaintenanceItemType.CoolantLiquid]: "Arrefecimento",
  [MaintenanceItemType.AirFilter]: "Filtro de ar",
  [MaintenanceItemType.FuelFilter]: "Filtro de combustível",
  [MaintenanceItemType.CabinFilter]: "Filtro de cabine",
  [MaintenanceItemType.DifferentialOil]: "Óleo do diferencial",
  [MaintenanceItemType.TransferCaseOil]: "Óleo da caixa de transferência",
};

/** Itens que a Nova troca (P04) oferece, na ordem do canvas. */
export const MAINTENANCE_TYPE_OPTIONS = [
  MaintenanceItemType.EngineOil,
  MaintenanceItemType.OilFilter,
  MaintenanceItemType.AirFilter,
  MaintenanceItemType.FuelFilter,
  MaintenanceItemType.CabinFilter,
  MaintenanceItemType.GearboxOil,
  MaintenanceItemType.CoolantLiquid,
  MaintenanceItemType.BrakeFluid,
].map((value) => ({ value, label: MAINTENANCE_TYPE_NAMES[value] }));

/** Nome padronizado do item, independente do texto que o backend devolver. */
export const getMaintenanceTypeLabel = (
  item: Pick<LabelItem, "providedServiceId" | "maintenanceTypeName">,
): string | null =>
  MAINTENANCE_TYPE_NAMES[item.providedServiceId] ?? item.maintenanceTypeName ?? null;
