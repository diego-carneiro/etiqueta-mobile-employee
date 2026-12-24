import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import {
  ApprovalStatus,
  approveVehicle,
  getVehicleByLicensePlate,
  updateVehicle,
  type UpdateVehicleParams,
  type Vehicle,
} from "../services/vehiclesService";
import { approveCustomer, getCustomerById } from "../services/customerService";
import { queryKeys } from "../queryKeys";

export const normalizePlate = (value: string) =>
  value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 7);

/** 404 = placa sem cadastro. */
export const isNotFoundError = (error: unknown) =>
  isAxiosError(error) && error.response?.status === 404;

// O retry padrão (queryClient) já não repete 4xx, então 404 falha na hora.
// `trackSearch: true` só na busca que o funcionário dispara (P02).
export const vehicleByPlateQuery = (plate: string, options?: { trackSearch?: boolean }) => ({
  queryKey: queryKeys.vehicles.byPlate(plate),
  queryFn: () => getVehicleByLicensePlate(plate, options),
});

export const useVehicleByLicensePlate = (
  licensePlate: string,
  options?: { enabled?: boolean },
) => {
  const plate = normalizePlate(licensePlate);
  return useQuery({
    ...vehicleByPlateQuery(plate),
    enabled: options?.enabled ?? !!plate,
  });
};

/** Vários veículos de uma vez (P02: status das últimas placas). */
export const useVehiclesByPlates = (plates: string[]) =>
  useQueries({
    queries: plates.map((plate) => ({
      ...vehicleByPlateQuery(normalizePlate(plate)),
      enabled: !!plate,
    })),
  });

/**
 * P07 Aprovar cliente: grava as correções do carro (se houver), aprova o
 * carro e, se o cadastro do cliente também estiver pendente, o cliente.
 * Depois recarrega o carro pela placa (a antiga e a nova, se mudou).
 */
export const useApproveRegistration = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ vehicle, changes }: { vehicle: Vehicle; changes?: UpdateVehicleParams }) => {
      if (changes && Object.keys(changes).length > 0) {
        await updateVehicle(vehicle.id, changes);
      }
      await approveVehicle(vehicle.id);
      const customer = await queryClient.fetchQuery({
        queryKey: queryKeys.customers.detail(vehicle.customerId),
        queryFn: () => getCustomerById(vehicle.customerId),
      });
      if (customer.approvalStatus === ApprovalStatus.WaitingApproval) {
        await approveCustomer(vehicle.customerId);
      }
    },
    onSuccess: (_data, { vehicle, changes }) =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.vehicles.byPlate(normalizePlate(vehicle.licensePlate)),
        }),
        changes?.licensePlate &&
          queryClient.invalidateQueries({
            queryKey: queryKeys.vehicles.byPlate(normalizePlate(changes.licensePlate)),
          }),
        queryClient.invalidateQueries({ queryKey: queryKeys.labels.all }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.customers.detail(vehicle.customerId),
        }),
      ]),
  });
};
