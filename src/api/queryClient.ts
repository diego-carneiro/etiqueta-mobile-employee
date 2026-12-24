import { QueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

/** Erro 4xx (dado inválido, sem permissão, não encontrado): repetir não adianta. */
export const isClientError = (error: unknown) => {
  const status = isAxiosError(error) ? error.response?.status : undefined;
  return status !== undefined && status >= 400 && status < 500 && status !== 408 && status !== 429;
};

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 5 * 60_000,
      // Só repete falhas de rede/servidor (até 2 vezes).
      retry: (failureCount, error) => !isClientError(error) && failureCount < 2,
      refetchOnWindowFocus: true,
    },
    mutations: {
      retry: false,
    },
  },
});
