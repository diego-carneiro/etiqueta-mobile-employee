import type { Label } from "@/src/api/services/labelsService";
import { getRingStatus, type RingStatus } from "@/components/ui/StatusRing";
import { daysUntil, formatDate, formatKm } from "./format";

export type NextChange = {
  /** Dias até a próxima troca (negativo = vencida); null = sem registro. */
  days: number | null;
  /** Intervalo da troca atual em dias, para o preenchimento do anel. */
  intervalDays: number;
  date?: string;
  km?: string;
  status: RingStatus;
};

export const sortLabelsNewestFirst = (labels: Label[] | null | undefined) =>
  [...(labels ?? [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

/**
 * Próxima troca do carro: o item da etiqueta mais recente com a data mais
 * próxima (as etiquetas anteriores já foram substituídas por ela).
 */
export const getNextChange = (labels: Label[] | null | undefined): NextChange => {
  const latest = sortLabelsNewestFirst(labels)[0];
  const items = (latest?.itemsApplied ?? []).filter(
    (item) => !Number.isNaN(new Date(item.nextChangeDate).getTime()),
  );
  if (!latest || items.length === 0) {
    return { days: null, intervalDays: 180, status: "none" };
  }

  const next = items.reduce((soonest, item) =>
    new Date(item.nextChangeDate) < new Date(soonest.nextChangeDate) ? item : soonest,
  );
  const days = daysUntil(next.nextChangeDate);
  const intervalDays = Math.max(1, days - daysUntil(latest.createdAt));

  return {
    days,
    intervalDays,
    date: formatDate(next.nextChangeDate),
    km: formatKm(next.nextChangeInKm),
    status: getRingStatus(days),
  };
};
