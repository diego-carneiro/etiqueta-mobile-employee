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
  /** CPF do motorista (no backend, `taxId`). */
  taxId: string | null;
  isActive: boolean;
  approvalStatus: number;
  approvalStatusDescription: string;
  hasProfilePhoto: boolean;
  /** Data em que a loja aprovou o cadastro (null enquanto pendente). */
  approvalDate: string | null;
  /**
   * Pré-cadastrado na loja (P06): sem e-mail, CPF nem senha, ainda não usa o
   * app. Vira false quando a pessoa se cadastra com a mesma placa e celular.
   */
  isPreRegistered: boolean;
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

/** PreRegistrationVehicleDTO: só a placa é obrigatória (`year: 0` = não informado). */
export interface PreRegistrationVehicle {
  licensePlate: string;
  brand?: string;
  model?: string;
  year?: number;
  color?: string;
}

/** CustomerPreRegistrationDTO */
export interface PreRegisterCustomerParams {
  /** Celular com DDD (10 ou 11 dígitos): é a chave para o cliente assumir o cadastro. */
  phoneNumber: string;
  /** Opcional: sem ele o backend usa "Cliente pré-cadastrado". */
  name?: string;
  vehicle: PreRegistrationVehicle;
}

/** CustomerPreRegistrationResultDTO */
export interface PreRegisterCustomerResult {
  customerId: string;
  vehicleId: string;
  licensePlate: string | null;
  isPreRegistered: boolean;
}

/**
 * P06 Pré-cadastro pela loja: POST /customers/pre-registration. Cliente e
 * carro nascem aprovados (carro principal), então a etiqueta já pode ser
 * emitida com o `vehicleId` devolvido. O cliente não loga até se cadastrar
 * no app com a mesma placa e o mesmo celular. 400
 * LICENSE_PLATE_ALREADY_REGISTERED se a placa já existir.
 */
export const preRegisterCustomer = async (
  params: PreRegisterCustomerParams,
): Promise<PreRegisterCustomerResult> => {
  const response = await api.post("/customers/pre-registration", params);
  return response.data;
};
