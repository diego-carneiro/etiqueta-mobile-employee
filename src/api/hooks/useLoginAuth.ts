import { useMutation } from "@tanstack/react-query";
import { employeeLogin } from "../services/loginService";
import { authStorage } from "../authStorage";

export const useEmployeeLogin = () =>
  useMutation({
    mutationFn: employeeLogin,
    onSuccess: async (data) => {
      await Promise.all([
        authStorage.setToken(data.token),
        authStorage.setUserId(data.id),
        authStorage.setUsername(data.username),
      ]);
    },
  });
