export const queryKeys = {
  employees: {
    detail: (id: string) => ["employees", id] as const,
  },
  customers: {
    detail: (id: string) => ["customers", id] as const,
  },
  vehicles: {
    byPlate: (plate: string) => ["vehicles", "plate", plate] as const,
  },
  labels: {
    byEmployee: (employeeId: string, page: number, pageSize: number) =>
      ["labels", "employee", employeeId, page, pageSize] as const,
    byVehicle: (vehicleId: string) => ["labels", "vehicle", vehicleId] as const,
    canEdit: (labelId: string) => ["labels", labelId, "canEdit"] as const,
    lookup: (employeeId: string, licensePlate: string) =>
      ["labels", "lookup", employeeId, licensePlate] as const,
  },
  catalogs: {
    brands: ["catalogs", "brands"] as const,
    compositions: (brand?: string) => ["catalogs", "compositions", brand ?? null] as const,
    viscosities: (composition?: string) =>
      ["catalogs", "viscosities", composition ?? null] as const,
    types: ["catalogs", "types"] as const,
    providedServices: ["catalogs", "providedServices"] as const,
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
