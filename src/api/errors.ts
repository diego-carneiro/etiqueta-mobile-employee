import { isAxiosError } from "axios";

// Extrai do corpo da resposta (ASP.NET ProblemDetails, { message }, string...)
// uma mensagem legível para o usuário.
const extractServerMessage = (data: unknown): string | null => {
  if (!data) return null;
  if (typeof data === "string") return data.trim() || null;
  if (typeof data !== "object") return null;

  const body = data as Record<string, unknown>;

  // ProblemDetails de validação: { errors: { Campo: ["msg"] } }
  if (body.errors && typeof body.errors === "object") {
    const messages = Object.values(body.errors as Record<string, unknown>)
      .flat()
      .filter((m): m is string => typeof m === "string");
    if (messages.length > 0) return messages.join("\n");
  }

  for (const key of ["message", "detail", "error", "title"]) {
    const value = body[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }

  return null;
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

  const { status, data } = error.response;
  const serverMessage = extractServerMessage(data);

  switch (status) {
    case 400:
    case 422:
      return serverMessage
        ? `Dados inválidos: ${serverMessage}`
        : "Algum dado enviado é inválido. Confira os campos e tente novamente.";
    case 401:
      return "Sua sessão expirou. Saia e entre novamente.";
    case 403:
      return serverMessage ?? "Seu usuário não tem permissão para esta ação.";
    case 404:
      return serverMessage ?? "Registro não encontrado.";
    case 409:
      return serverMessage ?? "Já existe um registro conflitante.";
    default:
      if (status >= 500) {
        return serverMessage
          ? `Erro no servidor (${status}): ${serverMessage}`
          : `Erro no servidor (${status}). Tente novamente em instantes.`;
      }
      return serverMessage ?? `${fallback} (código ${status})`;
  }
};
