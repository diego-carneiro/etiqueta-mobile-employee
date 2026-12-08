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

/** "Fiat Argo 2022": marca + modelo + ano, sem repetir a marca. */
export const formatVehicleName = (
  vehicle: { brand?: string | null; model?: string | null; year?: number | null } | null | undefined,
): string => {
  if (!vehicle) return "";
  const brand = vehicle.brand?.trim() ?? "";
  const model = vehicle.model?.trim() ?? "";
  const withBrand =
    brand && !model.toLowerCase().startsWith(brand.toLowerCase())
      ? `${brand} ${model}`
      : model;
  return [withBrand, vehicle.year].filter(Boolean).join(" ").trim();
};
