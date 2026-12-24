import { useMutation } from "@tanstack/react-query";
import { confirmPasswordRecovery, requestPasswordRecovery } from "../services/loginService";

/** Passo 1: envia o código de recuperação para o e-mail. */
export const useRequestPasswordRecovery = () =>
  useMutation({ mutationFn: (email: string) => requestPasswordRecovery(email) });

/** Passo 2: confirma o código e define a nova senha. */
export const useConfirmPasswordRecovery = () =>
  useMutation({ mutationFn: confirmPasswordRecovery });
