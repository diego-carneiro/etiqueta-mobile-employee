import api from "../axios";
import type { Label } from "./labelsService";

export interface Vehicle {
  id: string;
  customerId: string;
  licensePlate: string;
  brand: string;
  model: string;
  year: number;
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
