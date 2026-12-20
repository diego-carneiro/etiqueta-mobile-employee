/**
 * Política de senha do funcionário (PasswordPolicies:Employee no backend):
 * mín. 8 caracteres, com ao menos uma maiúscula, uma minúscula e um número.
 */
export const MIN_PASSWORD = 8;

export const PASSWORD_HINT = `Mínimo de ${MIN_PASSWORD} caracteres, com letra maiúscula, minúscula e número.`;

/** Retorna a mensagem de erro, ou `null` se a senha é válida. */
export const validatePassword = (password: string): string | null => {
  if (password.length < MIN_PASSWORD) {
    return `A senha precisa de no mínimo ${MIN_PASSWORD} caracteres.`;
  }
  if (!/[A-Z]/.test(password)) return "A senha precisa de ao menos uma letra maiúscula.";
  if (!/[a-z]/.test(password)) return "A senha precisa de ao menos uma letra minúscula.";
  if (!/\d/.test(password)) return "A senha precisa de ao menos um número.";
  return null;
};
