import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getCustomerById, preRegisterCustomer } from "../services/customerService";
import { queryKeys } from "../queryKeys";
import { normalizePlate } from "./useVehicles";

export const useCustomerById = (customerId: string) =>
  useQuery({
    queryKey: queryKeys.customers.detail(customerId),
    queryFn: () => getCustomerById(customerId),
    enabled: !!customerId,
  });

/**
 * P06 Pré-cadastro pela loja. Depois do sucesso, descarta a busca da placa
 * (que estava em 404) para a Nova troca carregar o carro recém-criado.
 */
export const usePreRegisterCustomer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: preRegisterCustomer,
    onSuccess: async (_data, { vehicle }) => {
      queryClient.removeQueries({
        queryKey: queryKeys.vehicles.byPlate(normalizePlate(vehicle.licensePlate)),
      });
      await queryClient.invalidateQueries({ queryKey: queryKeys.labels.all });
    },
  });
};
