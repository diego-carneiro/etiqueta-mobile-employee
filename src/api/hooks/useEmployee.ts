import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getEmployeeById,
  uploadEmployeeProfilePhoto,
  type UploadEmployeeProfilePhotoParams,
} from "../services/employeeService";
import { queryKeys } from "../queryKeys";

export const useEmployeeById = (employeeId: string) =>
  useQuery({
    queryKey: queryKeys.employees.detail(employeeId),
    queryFn: () => getEmployeeById(employeeId),
    enabled: !!employeeId,
    staleTime: 5 * 60_000,
  });

export const useUploadEmployeeProfilePhoto = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: UploadEmployeeProfilePhotoParams) =>
      uploadEmployeeProfilePhoto(params),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.employees.detail(variables.employeeId),
      });
    },
  });
};
