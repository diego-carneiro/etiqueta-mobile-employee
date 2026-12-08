import api from "../axios";

export interface CatalogEntry {
  id: number;
  name: string;
}

export interface Brand {
  id: string;
  name: string;
}

export const getBrands = async (): Promise<Brand[]> => {
  const response = await api.get("/brands");
  return response.data;
};

export const getCompositions = async (
  brand?: string,
): Promise<CatalogEntry[]> => {
  const response = await api.get("/maintenanceItems/compositions", {
    params: brand ? { brand } : undefined,
  });
  return response.data;
};

export const getViscosities = async (
  composition: string,
): Promise<CatalogEntry[]> => {
  const response = await api.get("/maintenanceItems/viscosities", {
    params: { composition },
  });
  return response.data;
};

export const getPackageTypes = async (): Promise<CatalogEntry[]> => {
  const response = await api.get("/maintenanceItems/types");
  return response.data;
};

export interface NextChangePolicy {
  providedServiceId: number;
  composition: string | null;
  currentMileage: number;
  minNextChangeInKm: number;
  maxNextChangeInKm: number;
  suggestedNextChangeInKm: number;
  minimumAbsoluteNextChangeInKm: number;
  maximumAbsoluteNextChangeInKm: number;
  suggestedAbsoluteNextChangeInKm: number;
  intervalMonths: number;
}

/** Regra de próxima troca (KM e meses) que o backend aplica a cada item. */
export const getNextChangePolicy = async (params: {
  providedServiceId: number;
  currentMileage: number;
  composition?: string;
}): Promise<NextChangePolicy> => {
  const response = await api.get("/maintenanceItems/nextChangePolicy", {
    params,
  });
  return response.data;
};
