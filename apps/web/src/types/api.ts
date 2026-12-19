/** Contratos de dados usados pelo frontend, alinhados com o formato único de erro da API. */
export interface Usuario {
  id: string
  nome: string
  email: string
}

/** Formato único de erro da API: { statusCode, code, message }, com mensagens em PT-BR. */
export interface ErroApi {
  statusCode: number
  code: string
  message: string
  /** Erros por campo, usados na validação de formulários (ex.: cadastro). */
  campos?: Record<string, string[]>
}
