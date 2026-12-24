export const queryKeys = {
  employees: {
    detail: (id: string) => ["employees", id] as const,
    photo: (id: string) => ["employees", id, "photo"] as const,
  },
  customers: {
    all: ["customers"] as const,
    detail: (id: string) => ["customers", id] as const,
  },
  vehicles: {
    all: ["vehicles"] as const,
    byPlate: (plate: string) => ["vehicles", "plate", plate] as const,
  },
  labels: {
    all: ["labels"] as const,
    list: (filter: object) => ["labels", "list", filter] as const,
    count: (filter: object) => ["labels", "count", filter] as const,
    byVehicle: (vehicleId: string) => ["labels", "vehicle", vehicleId] as const,
  },
  catalogs: {
    brands: ["catalogs", "brands"] as const,
    compositions: (brand?: string) => ["catalogs", "compositions", brand ?? null] as const,
    viscosities: (composition?: string) =>
      ["catalogs", "viscosities", composition ?? null] as const,
    types: ["catalogs", "types"] as const,
    companyServices: (companyId: string) =>
      ["catalogs", "companyServices", companyId] as const,
    nextChangePolicy: (
      providedServiceId: number,
      currentMileage: number,
      composition?: string,
    ) =>
      [
        "catalogs",
        "nextChangePolicy",
        providedServiceId,
        currentMileage,
        composition ?? null,
      ] as const,
  },
};
