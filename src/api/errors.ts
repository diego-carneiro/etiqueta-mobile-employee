import { isAxiosError } from "axios";

/** Separador flexível: casa "License plate already", "LICENSE_PLATE_ALREADY" etc. */
const _ = "[\\s_-]*";
const rx = (...words: string[]) => new RegExp(words.join(_), "i");

/**
 * Erros conhecidos do backend → texto para o funcionário. Cada regra é testada
 * contra o `errorCode` (ex.: "INVALID_CREDENTIALS") e contra as mensagens em
 * inglês do envelope, porque a API não publica um catálogo de códigos.
 */
const KNOWN_ERRORS: [RegExp, string][] = [
  [rx("invalid", "credentials"), "E-mail ou senha incorretos."],
  [rx("e", "?mail", "or", "password", "is", "incorrect"), "E-mail ou senha incorretos."],
  [rx("e", "?mail", "and", "password", "are", "required"), "Informe e-mail e senha."],
  [rx("license", "plate", "already"), "Esta placa já está cadastrada em outro carro."],
  [rx("invalid", "license", "plate"), "Placa inválida. Use os formatos ABC1234 ou ABC1D23."],
  [rx("license", "plate", "(format|invalid)"), "Placa inválida. Use os formatos ABC1234 ou ABC1D23."],
  [rx("vehicle", "not", "found"), "Carro não encontrado."],
  [rx("invalid", "year"), "Ano do carro inválido."],
  [rx("year", "must"), "Ano do carro inválido."],
  [/deactivated|inactive/i, "Este acesso está desativado. Fale com o administrador da loja."],
  [rx("cannot", "be", "null", "or", "empty"), "Preencha todos os campos obrigatórios."],
];

const translate = (...candidates: (string | null | undefined)[]) => {
  for (const candidate of candidates) {
    if (!candidate) continue;
    const hit = KNOWN_ERRORS.find(([pattern]) => pattern.test(candidate));
    if (hit) return hit[1];
  }
  return null;
};

const asStrings = (value: unknown): string[] =>
  (Array.isArray(value) ? value : value && typeof value === "object" ? Object.values(value) : [])
    .flat()
    .filter((msg): msg is string => typeof msg === "string" && !!msg.trim())
    .map((msg) => msg.trim());

/**
 * Extrai do corpo da resposta uma mensagem legível. Formatos do backend:
 *  - envelope atual: { message, errorCode, errors: ["..."] }
 *  - ProblemDetails: { title, detail, errors: { Campo: ["msg"] } }
 *  - string pura
 */
const extractServerMessage = (data: unknown): string | null => {
  if (!data) return null;
  if (typeof data === "string") return translate(data) ?? (data.trim() || null);
  if (typeof data !== "object") return null;

  const body = data as Record<string, unknown>;
  const details = asStrings(body.errors);
  const message = [body.message, body.detail, body.error, body.title].find(
    (m): m is string => typeof m === "string" && !!m.trim(),
  );
  const code = typeof body.errorCode === "string" ? body.errorCode : null;

  return translate(code, ...details, message) ?? (details.length ? details.join("\n") : null) ?? message?.trim() ?? null;
};

/** `errorCode` do envelope de erro (ex.: "INVALID_CREDENTIALS"). */
export const getApiErrorCode = (error: unknown): string | undefined => {
  const code = isAxiosError(error) ? (error.response?.data as any)?.errorCode : undefined;
  return typeof code === "string" ? code : undefined;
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
      return serverMessage ?? "Algum dado enviado é inválido. Confira os campos e tente novamente.";
    case 401:
      return "Sua sessão expirou. Saia e entre novamente.";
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
        // Erros de banco vêm genéricos (sem SQL); mostra o texto só se houver.
        return serverMessage
          ? `Erro no servidor (${status}): ${serverMessage}`
          : `Erro no servidor (${status}). Tente novamente em instantes.`;
      }
      return serverMessage ?? `${fallback} (código ${status})`;
  }
};
