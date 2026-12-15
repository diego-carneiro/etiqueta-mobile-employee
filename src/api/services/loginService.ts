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
