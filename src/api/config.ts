/**
 * Endereço do backend. Vem de EXPO_PUBLIC_API_URL (definido por perfil no
 * eas.json ou num .env local); sem ele, usa a produção.
 */
export const API_URL = (
  process.env.EXPO_PUBLIC_API_URL || "https://etiqueta-back-production.up.railway.app"
).replace(/\/+$/, "");

/** Tempo máximo de uma requisição antes de mostrar "servidor demorou". */
export const API_TIMEOUT_MS = 15_000;
