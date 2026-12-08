/**
 * MODO MOCK (branch `mock-test`).
 *
 * Quando ativo, nenhuma requisição sai do aparelho: o axios usa o adapter de
 * `src/mock/adapter.ts`, que responde todas as rotas com dados locais. O app
 * se comporta como se um funcionário validado tivesse entrado com senha, para
 * navegar offline por todas as telas e conferir o visual num APK.
 *
 * Pode ser desligado no build com EXPO_PUBLIC_MOCK_MODE=false.
 */
export const MOCK_MODE = process.env.EXPO_PUBLIC_MOCK_MODE !== "false";

/** Latência simulada (ms) para que os estados de carregamento apareçam. */
export const MOCK_LATENCY_MS = 450;

/** Credenciais pré-preenchidas no login. Qualquer e-mail/senha é aceito. */
export const MOCK_LOGIN = {
  email: "carlos.mendes@autocenteravenida.com.br",
  password: "12345678",
};

/**
 * Placas de teste: cada uma mostra uma situação do anel da próxima troca.
 * Qualquer outra placa válida também abre um veículo (gerado na hora).
 */
export const MOCK_PLATES = [
  { plate: "RVB2E03", hint: "Atenção" },
  { plate: "ABC1234", hint: "Em dia" },
  { plate: "QWE4R56", hint: "Troque já" },
  { plate: "FGH5J67", hint: "Hoje" },
  { plate: "BRA2E19", hint: "Vencida" },
  { plate: "MCK0A00", hint: "Sem registro" },
] as const;

/** Valores que a Nova etiqueta já traz preenchidos no modo mock. */
export const MOCK_LABEL_FORM = {
  mileageIncrement: 10_000,
  brand: "Mobil",
  composition: "Sintético",
  viscosity: "5W-30",
  packageType: "Granel",
  selectedTypes: [1, 2, 3],
};
