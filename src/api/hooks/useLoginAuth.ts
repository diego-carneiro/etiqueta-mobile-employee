import { useMutation } from "@tanstack/react-query";
import { employeeLogin } from "../services/loginService";
import { authStorage } from "../authStorage";
import { queryClient } from "../queryClient";

export const useEmployeeLogin = () =>
  useMutation({
    mutationFn: employeeLogin,
    onSuccess: async (data) => {
      // Nada do usuário anterior pode sobrar no cache (só as consultas: limpar
      // as mutações aqui cortaria esta própria).
      queryClient.removeQueries();
      await authStorage.saveSession({
        token: data.token ?? "",
        userId: data.id,
        username: data.username ?? "",
        sessionTimeoutMinutes: data.sessionTimeout,
      });
    },
  });
