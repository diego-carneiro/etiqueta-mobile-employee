import api from "../axios";
import type { Vehicle } from "./vehiclesService";

export interface CustomerLastCompany {
  id: string;
  name: string;
}

export interface CustomerAddress {
  id: string;
  postalCode: string;
  street: string;
  number: number;
  additionalInfo: string;
  neighborhood: string;
  city: string;
  state: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  /**
   * CPF do cliente, mostrado mascarado no P07 (Aprovar cliente).
   * PENDENTE BACKEND: confirmar o nome do campo no GET /customers/{id}.
   */
  cpf?: string | null;
  isActive: boolean;
  approvalStatus: number;
  approvalStatusDescription: string;
  hasProfilePhoto: boolean;
  lastCompany: CustomerLastCompany;
  vehicles: Vehicle[];
  address: CustomerAddress;
}

export const getCustomerById = async (
  customerId: string,
  getOnlyMainVehicle = false,
): Promise<Customer> => {
  const response = await api.get(`/customers/${customerId}`, {
    params: { getOnlyMainVehicle },
  });

  return response.data;
};
