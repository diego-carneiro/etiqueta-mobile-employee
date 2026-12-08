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

/** Credenciais pré-preenchidas no login (P01). Qualquer e-mail/senha é aceito. */
export const MOCK_LOGIN = {
  email: "funcionario@autocenteravenida.com.br",
  password: "12345678",
};

/**
 * "Últimas placas" do P02 na primeira abertura, como no canvas. Situação de
 * cada placa de teste:
 * - RVB2E03 cadastro pendente (abre o P07; depois de aprovada, ATENÇÃO)
 * - FTR4B21 EM DIA · QOP7H55 ATENÇÃO · GHK2J09 VENCIDA
 * - HJK5L78 TROQUE JÁ · MCK0A00 SEM REGISTRO
 * - qualquer outra placa válida: sem cadastro (P06)
 */
export const MOCK_RECENT_PLATES = ["RVB2E03", "FTR4B21", "QOP7H55", "GHK2J09"];

/** Placa já digitada na busca (P02), como no canvas. */
export const MOCK_SEARCH_PLATE = "RVB2E03";

/** Valores que a Nova troca (P04) já traz preenchidos, como no canvas. */
export const MOCK_LABEL_FORM = {
  mileageIncrement: 9_600,
  brand: "Motul",
  composition: "Sintético",
  viscosity: "5W-30",
  packageType: "Frasco lacrado",
  selectedTypes: [1, 2],
};
