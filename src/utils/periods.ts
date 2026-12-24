/** Início dos períodos usados nos filtros (horário local, em ISO). */
const startOfDay = (daysAgo = 0) => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - daysAgo);
  return date;
};

/** Hoje, desde 00:00. */
export const todayStart = () => startOfDay().toISOString();

/** Últimos `days` dias contando hoje (7 dias = hoje + 6 anteriores). */
export const lastDaysStart = (days: number) => startOfDay(days - 1).toISOString();

/** Dia 1 do mês atual. */
export const monthStart = () => {
  const date = startOfDay();
  date.setDate(1);
  return date.toISOString();
};

/**
 * Etiquetas do funcionário logado no mês atual. Histórico (P08, filtro "Mês")
 * e Perfil (P09, "etiquetas este mês") usam este mesmo filtro, então contam
 * igual e dividem o mesmo cache.
 */
export const monthLabelsFilter = (employeeId: string) => ({
  EmployeeId: employeeId,
  DateFrom: monthStart(),
});
