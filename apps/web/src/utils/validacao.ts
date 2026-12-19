const PADRAO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Validação simples de formato de e-mail, usada nos formulários. */
export function emailValido(email: string): boolean {
  return PADRAO_EMAIL.test(email.trim())
}
