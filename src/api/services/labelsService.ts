import api from "../axios";
import type { PaginatedResponse } from "../types/paginated-response";

export interface LabelItem {
  id: string;
  labelId: string;
  providedServiceId: number;
  maintenanceTypeName: string | null;
  lastChangeDate: string;
  lastChangeInKm: number;
  nextChangeDate: string;
  nextChangeInKm: number;
  brand: string | null;
  specification: string | null;
  viscosity: string | null;
  composition: string | null;
  packageType: string | null;
  isExpired: boolean;
  status: string | null;
}

export interface Label {
  id: string;
  vehicleId: string;
  employeeId: string;
  companyId: string;
  vehicleLicensePlate: string | null;
  employeeName: string | null;
  companyName: string | null;
  createdAt: string;
  mileage: number;
  itemsApplied: LabelItem[] | null;
}

export interface LabelItemCreateParams {
  /** MaintenanceItemTypeEnum (ver src/constants/maintenanceTypes.ts). */
  maintenanceType: number;
  brand?: string;
  specification?: string;
  viscosity?: string;
  composition?: string;
  type?: string;
  /** KM absoluto da próxima troca, quando a loja altera o prazo sugerido. */
  nextChangeInKm?: number;
  /** Opcional: sem ele o backend calcula pela política do item. */
  nextChangeDate?: string;
}

export interface CreateLabelParams {
  companyId: string;
  employeeId: string;
  mileage: number;
  itemsApplied: LabelItemCreateParams[];
}

/**
 * Cria a etiqueta no veículo (header `vehicleId`, obrigatório). Responde 201
 * sem corpo. Para o funcionário, `employeeId` e `companyId` saem do token.
 */
export const createLabel = async (
  vehicleId: string,
  params: CreateLabelParams,
): Promise<void> => {
  await api.post("/labels", params, { headers: { vehicleId } });
};

export const getLabelsByVehicleId = async (
  vehicleId: string,
): Promise<Label[]> => {
  const response = await api.get(`/labels/${vehicleId}`);
  return response.data;
};

export const getLabelsByEmployeeId = async (
  employeeId: string,
): Promise<Label[]> => {
  const response = await api.get(`/labels/history/${employeeId}`);
  return response.data;
};

export const getLabelCanEdit = async (labelId: string): Promise<boolean> => {
  const response = await api.get<{ canEdit: boolean }>(`/labels/${labelId}/canEdit`);
  return response.data.canEdit;
};

export interface LabelsQueryParams {
  EmployeeName?: string;
  EmployeeId?: string;
  CompanyId?: string;
  VehicleId?: string;
  LicensePlate?: string;
  DateFrom?: string;
  DateTo?: string;
  Month?: number;
  Year?: number;
  SortBy?: string;
  SortDirection?: string;
}

export interface LabelsPaginationHeaders {
  page?: number;
  pageSize?: number;
}

export type LabelsPaginatedResponse = PaginatedResponse<Label>;

/** `page` e `pageSize` vão como headers (pageSize máximo: 100). */
const paginationHeaders = (pagination?: LabelsPaginationHeaders) => ({
  ...(pagination?.page !== undefined ? { page: String(pagination.page) } : {}),
  ...(pagination?.pageSize !== undefined
    ? { pageSize: String(Math.min(pagination.pageSize, 100)) }
    : {}),
});

/** Remove filtros vazios para não mandar `EmployeeId=` na query. */
const cleanParams = (params: LabelsQueryParams) =>
  Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== ""),
  );

export const getLabels = async (
  params: LabelsQueryParams = {},
  pagination?: LabelsPaginationHeaders,
): Promise<LabelsPaginatedResponse> => {
  const response = await api.get("/labels", {
    params: cleanParams(params),
    headers: paginationHeaders(pagination),
  });

  return response.data;
};

export interface LabelLookup {
  labelId: string;
  customerName: string | null;
  vehicleName: string | null;
  licensePlate: string | null;
  employeeName: string | null;
  generatedDate: string | null;
  generatedTime: string | null;
  totalLabels: number;
}

export type LabelLookupPaginatedResponse = PaginatedResponse<LabelLookup>;

/** Visão resumida do histórico (cliente, veículo, placa, funcionário, data). */
export const getLabelsLookup = async (
  params: LabelsQueryParams = {},
  pagination?: LabelsPaginationHeaders,
): Promise<LabelLookupPaginatedResponse> => {
  const response = await api.get("/labels/lookup", {
    params: cleanParams(params),
    headers: paginationHeaders(pagination),
  });

  return response.data;
};
