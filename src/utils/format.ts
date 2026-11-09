import type { LabelItem } from "@/src/api/services/labelsService";

export const formatDate = (iso: string) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "--/--/----";
  return date.toLocaleDateString("pt-BR");
};

/** 10000 -> "10.000 km" */
export const formatKm = (km: number | null | undefined) =>
  km === null || km === undefined
    ? "—"
    : `${km.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")} km`;

/** Especificação do óleo na ordem do manual: marca > tipo > viscosidade > embalagem. */
export const getOilSpecs = (
  item: Pick<LabelItem, "brand" | "composition" | "viscosity" | "packageType"> | null | undefined,
): string[] =>
  item
    ? [item.brand, item.composition, item.viscosity, item.packageType].filter(
        (value): value is string => !!value,
      )
    : [];
