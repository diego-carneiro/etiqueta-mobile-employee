import { authStorage } from "./authStorage";
import { queryClient } from "./queryClient";

type Listener = () => void;
const listeners = new Set<Listener>();

/** O layout raiz escuta para mandar o usuário de volta ao login. */
export const onSessionEnded = (listener: Listener) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

let ending = false;

/**
 * Encerra a sessão: apaga token e dados do usuário, limpa todo o cache do
 * TanStack Query (para o próximo login não ver dados do anterior) e avisa
 * quem estiver escutando.
 */
export const endSession = async () => {
  if (ending) return;
  ending = true;
  try {
    await queryClient.cancelQueries();
    queryClient.clear();
    await authStorage.clear();
    listeners.forEach((listener) => listener());
  } finally {
    ending = false;
  }
};
