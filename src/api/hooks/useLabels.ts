import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createLabel,
  getLabelCanEdit,
  getLabels,
  getLabelsByVehicleId,
  type CreateLabelParams,
} from "../services/labelsService";
import { queryKeys } from "../queryKeys";

export const useEmployeeLabelsPage = (
  employeeId: string,
  page: number,
  pageSize: number,
) =>
  useQuery({
    queryKey: queryKeys.labels.byEmployee(employeeId, page, pageSize),
    queryFn: () =>
      getLabels({ EmployeeId: employeeId }, { page, pageSize }),
    enabled: !!employeeId,
  });

const EMPLOYEE_LABELS_PAGE_SIZE = 10;

export const useEmployeeLabelsInfinite = (employeeId: string) =>
  useInfiniteQuery({
    queryKey: ["labels", "employee", employeeId, "infinite"],
    queryFn: ({ pageParam }) =>
      getLabels(
        { EmployeeId: employeeId },
        { page: pageParam, pageSize: EMPLOYEE_LABELS_PAGE_SIZE },
      ),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
    enabled: !!employeeId,
  });

export const useLabelsByVehicleId = (vehicleId: string) =>
  useQuery({
    queryKey: queryKeys.labels.byVehicle(vehicleId),
    queryFn: () => getLabelsByVehicleId(vehicleId),
    enabled: !!vehicleId,
  });

export const useLabelCanEdit = (labelId: string) =>
  useQuery({
    queryKey: queryKeys.labels.canEdit(labelId),
    queryFn: () => getLabelCanEdit(labelId),
    enabled: !!labelId,
  });

export interface CreateLabelVariables {
  vehicleId: string;
  licensePlate: string;
  params: CreateLabelParams;
}

export const useCreateLabel = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ vehicleId, params }: CreateLabelVariables) =>
      createLabel(vehicleId, params),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.labels.byVehicle(variables.vehicleId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.vehicles.byPlate(variables.licensePlate),
      });
      queryClient.invalidateQueries({ queryKey: ["labels", "employee"] });
    },
  });
};
