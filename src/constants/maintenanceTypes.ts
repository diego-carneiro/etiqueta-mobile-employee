// Valores de MaintenanceItemTypeEnum (1-11) não documentados no swagger — mapeamento
// abaixo segue a ordem da pág. 3/9 do wireframe e precisa ser confirmado contra o
// backend real (ex.: criar uma etiqueta de teste e conferir `itemsApplied[].maintenanceTypeName`)
// antes de ir pra produção.
export const MAINTENANCE_TYPE_OPTIONS = [
  { value: 1, label: "Óleo Motor" },
  { value: 2, label: "Filtro óleo motor" },
  { value: 3, label: "Filtro de ar" },
  { value: 4, label: "Filtro combustível" },
  { value: 5, label: "Filtro Cabine" },
  { value: 6, label: "Óleo câmbio" },
  { value: 7, label: "Arrefecimento" },
  { value: 8, label: "Óleo de freio" },
] as const;
