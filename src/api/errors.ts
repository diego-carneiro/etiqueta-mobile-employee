import { isAxiosError } from "axios";

/**
 * Envelope de erro do backend:
 *   { message, errorCode, errors: ["..."], fields: [{ field, errorCode, message }] }
 * `message`, `errors[]` e `fields[].message` já vêm em português; `errorCode`
 * é curto e estável (ex.: INVALID_CREDENTIALS, INVALID_VEHICLE_YEAR).
 */
export interface ApiFieldError {
  /** Caminho do campo no corpo enviado (ex.: "vehicle.year", "phoneNumber"). */
  field: string;
  errorCode: string;
  message: string;
}

/**
 * Códigos em que o app usa um texto próprio no lugar do texto do backend
 * (mais curto ou mais útil para quem está no balcão).
 */
const MESSAGES_BY_CODE: Record<string, string> = {
  INVALID_CREDENTIALS: "E-mail ou senha incorretos.",
  LICENSE_PLATE_ALREADY_REGISTERED: "Esta placa já está cadastrada em outro carro.",
  INVALID_OR_EXPIRED_RECOVERY_CODE: "Código inválido ou expirado. Peça um novo código.",
};

const body = (error: unknown): Record<string, unknown> | null => {
  const data = isAxiosError(error) ? error.response?.data : null;
  return data && typeof data === "object" ? (data as Record<string, unknown>) : null;
};

const asStrings = (value: unknown): string[] =>
  (Array.isArray(value) ? value : value && typeof value === "object" ? Object.values(value) : [])
    .flat()
    .filter((msg): msg is string => typeof msg === "string" && !!msg.trim())
    .map((msg) => msg.trim());

/** `fields[]` do envelope (vazio se o erro não for de validação). */
export const getApiFieldErrors = (error: unknown): ApiFieldError[] => {
  const fields = body(error)?.fields;
  return Array.isArray(fields)
    ? fields.filter(
        (f): f is ApiFieldError =>
          !!f && typeof f.field === "string" && typeof f.message === "string",
      )
    : [];
};

/** Primeira mensagem de cada campo, pelo caminho (ex.: { "vehicle.year": "..." }). */
export const getApiFieldMessages = (error: unknown): Record<string, string> => {
  const result: Record<string, string> = {};
  for (const { field, message } of getApiFieldErrors(error)) result[field] ??= message;
  return result;
};

/** `errorCode` do envelope de erro (ex.: "INVALID_CREDENTIALS"). */
export const getApiErrorCode = (error: unknown): string | undefined => {
  const code = body(error)?.errorCode;
  return typeof code === "string" ? code : undefined;
};

/** Mensagem do backend: todas as de `errors[]` (uma por linha) ou `message`. */
const extractServerMessage = (error: unknown): string | null => {
  const data = isAxiosError(error) ? error.response?.data : null;
  if (typeof data === "string") return data.trim() || null;
  const payload = body(error);
  if (!payload) return null;

  const code = typeof payload.errorCode === "string" ? payload.errorCode : null;
  if (code && MESSAGES_BY_CODE[code]) return MESSAGES_BY_CODE[code];

  const details = asStrings(payload.errors);
  if (details.length) return [...new Set(details)].join("\n");
  const message = [payload.message, payload.detail, payload.title].find(
    (m): m is string => typeof m === "string" && !!m.trim(),
  );
  return message?.trim() ?? null;
};

/**
 * Converte um erro de requisição em uma mensagem que diga o motivo
 * (sem internet, servidor lento, sessão expirada, dado inválido...).
 */
export const getApiErrorMessage = (error: unknown, fallback: string): string => {
  if (!isAxiosError(error)) {
    return error instanceof Error && error.message ? error.message : fallback;
  }

  if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
    return "O servidor demorou para responder. Verifique a conexão e tente novamente.";
  }

  if (!error.response) {
    return "Sem conexão com a internet ou servidor indisponível. Verifique a conexão e tente novamente.";
  }

  const { status } = error.response;
  const serverMessage = extractServerMessage(error);

  switch (status) {
    case 400:
    case 422:
      return serverMessage ?? "Algum dado enviado é inválido. Confira os campos e tente novamente.";
    case 401:
      return getApiErrorCode(error) === "INVALID_CREDENTIALS"
        ? MESSAGES_BY_CODE.INVALID_CREDENTIALS
        : "Sua sessão expirou. Saia e entre novamente.";
    case 403:
      return serverMessage ?? "Seu usuário não tem permissão para esta ação.";
    case 404:
      return serverMessage ?? "Registro não encontrado.";
    case 409:
      return serverMessage ?? "Já existe um registro conflitante.";
    case 429:
      return "Muitas tentativas seguidas. Aguarde um minuto e tente novamente.";
    default:
      if (status >= 500) {
        return serverMessage
          ? `Erro no servidor (${status}): ${serverMessage}`
          : `Erro no servidor (${status}). Tente novamente em instantes.`;
      }
      return serverMessage ?? `${fallback} (código ${status})`;
  }
};
