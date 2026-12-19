export type TokenDI<T> = symbol & { readonly __tipoToken?: T };

export function criarTokenDI<T>(descricao: string): TokenDI<T> {
  return Symbol(descricao);
}
