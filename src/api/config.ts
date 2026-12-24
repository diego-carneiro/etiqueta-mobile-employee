/**
 * Endereço do backend. Vem de EXPO_PUBLIC_API_URL (definido por perfil no
 * eas.json ou num .env.local).
 *
 * - Perfil production (lojas): https://api.etiquetadigital.app (sem Swagger).
 * - Perfis preview e development, e local sem .env: homologação
 *   (https://api-staging.etiquetadigital.app, com dados simulados e Swagger).
 */
export const API_URL = (
  process.env.EXPO_PUBLIC_API_URL || "https://api-staging.etiquetadigital.app"
).replace(/\/+$/, "");

/** Tempo máximo de uma requisição antes de mostrar "servidor demorou". */
export const API_TIMEOUT_MS = 15_000;
