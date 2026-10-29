import { useQuery } from "@tanstack/react-query";
import { getCustomerById } from "../services/customerService";
import { queryKeys } from "../queryKeys";

export const useCustomerById = (customerId: string) =>
  useQuery({
    queryKey: queryKeys.customers.detail(customerId),
    queryFn: () => getCustomerById(customerId),
    enabled: !!customerId,
  });
