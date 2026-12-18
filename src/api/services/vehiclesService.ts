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

/**
 * P07 Aprovar cliente: POST /vehicles/{vehicleId}/approve. O corpo da resposta
 * não é usado (o swagger diz 204 no texto e 200 na resposta). Recusado: só o
 * Admin aprova (403).
 */
export const approveVehicle = async (vehicleId: string): Promise<void> => {
  await api.post(`/vehicles/${vehicleId}/approve`);
};
