import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  employeeProfilePhotoPath,
  getEmployeeById,
  uploadEmployeeProfilePhoto,
  type UploadEmployeeProfilePhotoParams,
} from "../services/employeeService";
import { authStorage } from "../authStorage";
import { API_URL } from "../config";
import { queryKeys } from "../queryKeys";

export const useEmployeeById = (employeeId: string) =>
  useQuery({
    queryKey: queryKeys.employees.detail(employeeId),
    queryFn: () => getEmployeeById(employeeId),
    enabled: !!employeeId,
    staleTime: 5 * 60_000,
  });

/** Id do funcionário logado (salvo no login). */
export const useCurrentEmployeeId = () => {
  const [employeeId, setEmployeeId] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    authStorage
      .getUserId()
      .then((id) => setEmployeeId(id ?? ""))
      .finally(() => setIsLoading(false));
  }, []);
  return { employeeId, isLoading };
};

/**
 * Fonte para o <Image> da foto de perfil: a rota é protegida, então vai com o
 * token no header. `version` muda a cada envio para furar o cache da imagem.
 */
export const useEmployeePhotoSource = (
  employeeId: string,
  hasProfilePhoto: boolean | undefined,
) => {
  const { data: token } = useQuery({
    queryKey: ["auth", "token"],
    queryFn: async () => (await authStorage.getToken()) ?? "",
    staleTime: Infinity,
  });
  const { data: version = 0 } = useQuery({
    queryKey: queryKeys.employees.photo(employeeId),
    queryFn: () => Date.now(),
    enabled: !!employeeId,
    staleTime: Infinity,
  });
  if (!employeeId || !hasProfilePhoto || !token) return null;
  return {
    uri: `${API_URL}${employeeProfilePhotoPath(employeeId)}?v=${version}`,
    headers: { Authorization: `Bearer ${token}` },
  };
};

export const useUploadEmployeeProfilePhoto = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: UploadEmployeeProfilePhotoParams) =>
      uploadEmployeeProfilePhoto(params),
    onSuccess: (_data, variables) =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.employees.detail(variables.employeeId),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.employees.photo(variables.employeeId),
        }),
      ]),
  });
};
