import api from "../axios";
import type { Label } from "./labelsService";

/** ApprovalStatusEnum: 0 aguardando, 1 aprovado, 2 recusado. */
export const ApprovalStatus = {
  WaitingApproval: 0,
  Approved: 1,
  Rejected: 2,
} as const;

export interface Vehicle {
  id: string;
  customerId: string;
  licensePlate: string;
  brand: string | null;
  model: string | null;
  year: number;
  color: string | null;
  fuelType: number | null;
  fuelTypeDescription: string | null;
  currentMileage: number | null;
  approvalStatus: number;
  approvalStatusDescription: string;
  approvedByEmployeeId: string | null;
  approvalDate: string | null;
  createdAt: string;
  lastEvaluationDate: string | null;
  lastEvaluationMileage: number | null;
  isMain: boolean;
  labels: Label[];
}

/**
 * Carro pela placa. `trackSearch` diz se a consulta entra nas buscas recentes
 * (GET /vehicles/recentSearches): só a busca feita pelo funcionário conta;
 * recarregamentos em segundo plano vão com `false`.
 */
export const getVehicleByLicensePlate = async (
  licensePlate: string,
  { trackSearch = false }: { trackSearch?: boolean } = {},
): Promise<Vehicle> => {
  const normalizedPlate = licensePlate
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase();

  const response = await api.get(`/vehicles/${normalizedPlate}`, {
    params: { trackSearch },
  });
  return response.data;
};

/** Campos do carro que o funcionário corrige no P07 (PUT parcial). */
export interface UpdateVehicleParams {
  licensePlate?: string;
  brand?: string;
  model?: string;
  year?: number;
}

/**
 * P07 Corrigir o carro: PUT /vehicles/{vehicleId}. O PUT é parcial (campo
 * omitido não muda) e responde 204; o backend valida placa (formato e
 * duplicada) e ano.
 */
export const updateVehicle = async (
  vehicleId: string,
  params: UpdateVehicleParams,
): Promise<void> => {
  await api.put(`/vehicles/${vehicleId}`, params);
};

export interface ApproveVehicleResponse {
  alreadyApproved: boolean;
  message: string;
}

/**
 * P07 Aprovar cliente: POST /vehicles/{vehicleId}/approve. Sempre 200 com
 * { alreadyApproved, message }. Recusado: só o Admin aprova (403).
 */
export const approveVehicle = async (vehicleId: string): Promise<ApproveVehicleResponse> => {
  const response = await api.post(`/vehicles/${vehicleId}/approve`);
  return response.data;
};
