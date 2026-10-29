import api from "../axios";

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
  maintenanceType: number;
  brand?: string;
  specification?: string;
  viscosity?: string;
  composition?: string;
  type?: string;
  nextChangeInKm?: number;
}

export interface CreateLabelParams {
  companyId: string;
  employeeId: string;
  mileage: number;
  itemsApplied: LabelItemCreateParams[];
}

export const createLabel = async (
  vehicleId: string,
  params: CreateLabelParams,
): Promise<void> => {
  await api.post("/labels", params, {
    headers: { vehicleId },
  });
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
  const response = await api.get(`/labels/${labelId}/canEdit`);
  return response.data;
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

export interface LabelsPaginatedResponse {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  data: Label[];
}

export const getLabels = async (
  params: LabelsQueryParams = {},
  paginationHeaders?: LabelsPaginationHeaders,
): Promise<LabelsPaginatedResponse> => {
  const response = await api.get("/labels", {
    params,
    headers: {
      ...(paginationHeaders?.page !== undefined
        ? { page: String(paginationHeaders.page) }
        : {}),
      ...(paginationHeaders?.pageSize !== undefined
        ? { pageSize: String(paginationHeaders.pageSize) }
        : {}),
    },
  });

  return response.data;
};
