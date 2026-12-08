import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import {
  approveVehicle,
  getVehicleByLicensePlate,
  type ApproveVehicleParams,
} from "../services/vehiclesService";
import { queryKeys } from "../queryKeys";

export const normalizePlate = (value: string) =>
  value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 7);

/** 404 = placa sem cadastro: não adianta tentar de novo. */
export const isNotFoundError = (error: unknown) =>
  isAxiosError(error) && error.response?.status === 404;

const retryUnlessNotFound = (failureCount: number, error: unknown) =>
  !isNotFoundError(error) && failureCount < 2;

export const vehicleByPlateQuery = (plate: string) => ({
  queryKey: queryKeys.vehicles.byPlate(plate),
  queryFn: () => getVehicleByLicensePlate(plate),
  retry: retryUnlessNotFound,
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

export const useApproveVehicle = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      vehicleId,
      params,
    }: {
      vehicleId: string;
      previousPlate: string;
      params: ApproveVehicleParams;
    }) => approveVehicle(vehicleId, params),
    onSuccess: (vehicle, variables) => {
      queryClient.removeQueries({
        queryKey: queryKeys.vehicles.byPlate(variables.previousPlate),
      });
      queryClient.setQueryData(
        queryKeys.vehicles.byPlate(vehicle.licensePlate),
        vehicle,
      );
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      queryClient.invalidateQueries({ queryKey: ["labels"] });
    },
  });
};
