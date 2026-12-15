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

export const getVehicleByLicensePlate = async (
  licensePlate: string,
): Promise<Vehicle> => {
  const normalizedPlate = licensePlate
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase();

  const response = await api.get(`/vehicles/${normalizedPlate}`);
  return response.data;
};

/**
 * P07 Aprovar cliente: POST /vehicles/{vehicleId}/approve (204, sem corpo).
 * Já aprovado também responde 204; recusado só o Admin aprova (403).
 */
export const approveVehicle = async (vehicleId: string): Promise<void> => {
  await api.post(`/vehicles/${vehicleId}/approve`);
};
