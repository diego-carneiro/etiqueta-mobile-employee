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
  name: string | null;
  email: string | null;
  phoneNumber: string | null;
  /**
   * CPF do motorista (só dígitos). No backend o CPF se chama `taxId`; hoje o
   * CustomerDTO do GET /customers/{id} ainda não o devolve, e a tela mostra
   * "—" até ele vir.
   */
  taxId?: string | null;
  isActive: boolean;
  approvalStatus: number;
  approvalStatusDescription: string;
  hasProfilePhoto: boolean;
  lastCompany: CustomerLastCompany | null;
  vehicles: Vehicle[] | null;
  address: CustomerAddress | null;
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

export interface ApproveCustomerResponse {
  alreadyApproved: boolean;
  message: string;
}

/** Aprova o cadastro do cliente (sempre 200, mesmo se já estava aprovado). */
export const approveCustomer = async (
  customerId: string,
): Promise<ApproveCustomerResponse> => {
  const response = await api.post(`/customers/${customerId}/approve`);
  return response.data;
};
