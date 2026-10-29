import { useQuery } from "@tanstack/react-query";
import { getVehicleByLicensePlate } from "../services/vehiclesService";
import { queryKeys } from "../queryKeys";

export const useVehicleByLicensePlate = (
  licensePlate: string,
  options?: { enabled?: boolean },
) => {
  const normalizedPlate = licensePlate
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase();

  return useQuery({
    queryKey: queryKeys.vehicles.byPlate(normalizedPlate),
    queryFn: () => getVehicleByLicensePlate(normalizedPlate),
    enabled: options?.enabled ?? !!normalizedPlate,
  });
};
