import type { LabelItem } from "@/src/api/services/labelsService";

// Valores de MaintenanceItemTypeEnum (1-11) não documentados no swagger — mapeamento
// abaixo segue a ordem da pág. 3/9 do wireframe e precisa ser confirmado contra o
// backend real (ex.: criar uma etiqueta de teste e conferir `itemsApplied[].maintenanceTypeName`)
// antes de ir pra produção. O endpoint público /maintenanceItems/nextChangePolicy
// confirma que o id 1 é o óleo do motor (único que varia com a composição).
export const MAINTENANCE_TYPE_OPTIONS = [
  { value: 1, label: "Óleo do motor" },
  { value: 2, label: "Filtro de óleo" },
  { value: 3, label: "Filtro de ar" },
  { value: 4, label: "Filtro de combustível" },
  { value: 5, label: "Filtro de cabine" },
  { value: 6, label: "Óleo do câmbio" },
  { value: 7, label: "Arrefecimento" },
  { value: 8, label: "Óleo de freio" },
] as const;

/** Nome padronizado do item, independente do texto que o backend devolver. */
export const getMaintenanceTypeLabel = (
  item: Pick<LabelItem, "providedServiceId" | "maintenanceTypeName">,
): string | null =>
  MAINTENANCE_TYPE_OPTIONS.find((o) => o.value === item.providedServiceId)
    ?.label ??
  item.maintenanceTypeName ??
  null;
