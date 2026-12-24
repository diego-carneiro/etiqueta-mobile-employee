import api from "../axios";

export type EmployeeLoginParams = {
  email: string;
  password: string;
};

export type EmployeeLoginResponse = {
  id: string;
  username: string | null;
  email: string | null;
  token: string | null;
  /** Duração da sessão, sempre em minutos. */
  sessionTimeout: number;
};

export const employeeLogin = async (
  params: EmployeeLoginParams,
): Promise<EmployeeLoginResponse> => {
  const response = await api.post("/employees/login", params);
  return response.data;
};

/**
 * POST /auth/password-recovery — público, atende funcionário. Envia por e-mail
 * um código de 6 caracteres (vale 30 min, uso único). Sempre 204, mesmo para
 * e-mail inexistente ou funcionário desativado; 429 com muitas tentativas.
 */
export const requestPasswordRecovery = async (email: string): Promise<void> => {
  await api.post("/auth/password-recovery", { email });
};

/**
 * POST /auth/password-recovery/confirm — 204 no sucesso. 400
 * INVALID_OR_EXPIRED_RECOVERY_CODE (código errado, usado ou vencido) ou com
 * os erros da política de senha do funcionário.
 */
export const confirmPasswordRecovery = async (params: {
  email: string;
  code: string;
  newPassword: string;
}): Promise<void> => {
  await api.post("/auth/password-recovery/confirm", params);
};
