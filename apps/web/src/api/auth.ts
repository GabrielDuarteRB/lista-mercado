import { http } from './http'
import { API_ENDPOINTS } from './endpoints'
import type { Usuario } from '@/types/api'

/** Corpo das respostas de autenticação (contrato v1). */
export interface RespostaAuth {
  usuario: Usuario
}

export interface PayloadCadastro {
  nome: string
  email: string
  senha: string
}

export interface PayloadLogin {
  email: string
  senha: string
}

/** Cria a conta já autenticando (US-01 CA1); erros: 400 ERRO_VALIDACAO, 409 EMAIL_EM_USO. */
export async function cadastrar(payload: PayloadCadastro): Promise<Usuario> {
  const resposta = await http.post<RespostaAuth>(API_ENDPOINTS.auth.cadastro, payload)
  return resposta.data.usuario
}

/** Entra na conta (US-02 CA1); erro: 401 CREDENCIAIS_INVALIDAS. */
export async function entrar(payload: PayloadLogin): Promise<Usuario> {
  const resposta = await http.post<RespostaAuth>(API_ENDPOINTS.auth.login, payload)
  return resposta.data.usuario
}

/** Renova a sessão a partir do cookie de refresh (transparente no interceptador). */
export async function renovarSessao(): Promise<Usuario> {
  const resposta = await http.post<RespostaAuth>(API_ENDPOINTS.auth.refresh)
  return resposta.data.usuario
}

/** Encerra a sessão: revoga o refresh token e limpa os cookies (204 sem corpo). */
export async function encerrarSessao(): Promise<void> {
  await http.post(API_ENDPOINTS.auth.logout)
}

/** Restaura a sessão ao abrir o app; sem sessão: 401 NAO_AUTENTICADO. */
export async function obterSessao(): Promise<Usuario> {
  const resposta = await http.get<RespostaAuth>(API_ENDPOINTS.auth.me)
  return resposta.data.usuario
}
