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

/** "Carlos Souza" -> "Carlos". */
export const firstName = (name: string | null | undefined) =>
  name?.trim().split(/\s+/)[0] ?? "";

/** CPF (`taxId` no backend) só com os dígitos do meio: "123.456.789-00" -> "***.456.789-**". */
export const maskCpf = (cpf: string | null | undefined) => {
  const digits = (cpf ?? "").replace(/\D/g, "");
  if (digits.length !== 11) return "—";
  return `***.${digits.slice(3, 6)}.${digits.slice(6, 9)}-**`;
};

/** "a", "a e b", "a, b e c". */
export const joinPt = (parts: string[]) =>
  parts.length <= 1
    ? parts.join("")
    : `${parts.slice(0, -1).join(", ")} e ${parts[parts.length - 1]}`;

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

type ItemLike = Pick<LabelItem, "providedServiceId" | "viscosity" | "composition">;

// Chaves = MaintenanceItemTypeEnum (ver src/constants/maintenanceTypes.ts).
const FILTERS: Record<number, string> = { 2: "óleo", 7: "ar", 8: "combustível", 9: "cabine" };
const OTHERS: Record<number, string> = {
  3: "óleo do câmbio",
  4: "fluido de direção",
  5: "fluido de freio",
  6: "arrefecimento",
  10: "óleo do diferencial",
  11: "óleo da caixa de transferência",
};

/**
 * Resumo do serviço numa linha (P03 e P08):
 * "Óleo 5W-30 + filtro de óleo", "Óleo 5W-40 + filtros de óleo e ar".
 */
export const serviceSummary = (items: ItemLike[] | null | undefined) => {
  const list = [...(items ?? [])].sort((a, b) => a.providedServiceId - b.providedServiceId);
  const ids = list.map((item) => item.providedServiceId);
  const parts: string[] = [];

  const oilItem = list.find((item) => item.providedServiceId === 1) ?? list[0];
  if (ids.includes(1)) {
    parts.push(["Óleo", oilItem?.viscosity].filter(Boolean).join(" "));
  }
  const filters = ids.filter((id) => FILTERS[id]).map((id) => FILTERS[id]);
  if (filters.length === 1) parts.push(`filtro de ${filters[0]}`);
  if (filters.length > 1) parts.push(`filtros de ${joinPt(filters)}`);
  ids.filter((id) => OTHERS[id]).forEach((id) => parts.push(OTHERS[id]));

  return parts.length > 0 ? capitalize(parts.join(" + ")) : "—";
};

/** Itens trocados por extenso (P10): "Óleo do motor, filtro de óleo". */
export const itemsList = (names: string[]) =>
  capitalize(names.map((name, i) => (i === 0 ? name : name.toLowerCase())).join(", "));

/** Itens trocados numa frase (P05): "Óleo e filtro de óleo". */
export const itemsSentence = (names: string[]) =>
  capitalize(
    joinPt(names.map((name) => (name === "Óleo do motor" ? "óleo" : name.toLowerCase()))),
  );

const startOfDay = (date: Date) => {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy.getTime();
};

/** Dias inteiros de hoje até a data (negativo = já passou). */
export const daysUntil = (iso: string) =>
  Math.round((startOfDay(new Date(iso)) - startOfDay(new Date())) / 86_400_000);

/** "Hoje 11:42", "Ontem 17:30" ou "05/12 14:05" (P08). */
export const formatDayTime = (iso: string) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const time = date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const days = -daysUntil(iso);
  if (days === 0) return `Hoje ${time}`;
  if (days === 1) return `Ontem ${time}`;
  return `${date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })} ${time}`;
};

/** Óleo numa linha (P05): "Motul 5W-30 sintético". */
export const oilSentence = (oil: {
  brand?: string | null;
  viscosity?: string | null;
  composition?: string | null;
}) =>
  [oil.brand, oil.viscosity, oil.composition?.toLowerCase()].filter(Boolean).join(" ") || "—";

/** Embalagem como veio do backend (catálogo GET /maintenanceItems/types). */
export const visiblePackage = (packageType: string | null | undefined) =>
  packageType?.trim() || null;

/** Chips do óleo (P03 e P10): marca · viscosidade · composição · embalagem. */
export const oilChips = (
  item:
    | Pick<LabelItem, "brand" | "viscosity" | "composition" | "packageType">
    | null
    | undefined,
): string[] =>
  item
    ? [item.brand, item.viscosity, item.composition, visiblePackage(item.packageType)].filter(
        (value): value is string => !!value,
      )
    : [];

export const onlyDigits = (value: string) => value.replace(/\D/g, "");

/** Máscara de celular com DDD: (11) 91234-5678 ou (11) 3123-4567. */
export const formatPhone = (value: string) => {
  const digits = onlyDigits(value).slice(0, 11);
  if (digits.length <= 2) return digits.length ? `(${digits}` : "";
  const ddd = digits.slice(0, 2);
  const rest = digits.slice(2);
  const split = rest.length > 8 ? 5 : 4;
  return rest.length > split
    ? `(${ddd}) ${rest.slice(0, split)}-${rest.slice(split)}`
    : `(${ddd}) ${rest}`;
};
