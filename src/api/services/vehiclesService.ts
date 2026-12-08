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

export interface ApproveVehicleParams {
  licensePlate: string;
  brand: string;
  model: string;
  year: number;
}

/**
 * P07 Aprovar cliente: a loja confere o cliente, corrige o carro se preciso e
 * aprova o cadastro pendente (approvalStatus 0 -> 1).
 * PENDENTE BACKEND: rota ainda não existe no swagger; o mock responde em
 * PATCH /vehicles/{vehicleId}/approve com o veículo atualizado.
 */
export const approveVehicle = async (
  vehicleId: string,
  params: ApproveVehicleParams,
): Promise<Vehicle> => {
  const response = await api.patch(`/vehicles/${vehicleId}/approve`, params);
  return response.data;
};
