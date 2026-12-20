import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import {
  cadastrar as cadastrarNaApi,
  encerrarSessao,
  entrar as entrarNaApi,
  obterSessao,
  type PayloadCadastro,
  type PayloadLogin,
} from '@/api/auth'
import type { Usuario } from '@/types/api'

/** Sessão do usuário: estado, carregamento via GET /auth/me e ações de auth (US-01/US-02). */
export const useSessaoStore = defineStore('sessao', () => {
  const usuario = ref<Usuario | null>(null)
  const autenticado = computed(() => usuario.value !== null)

  let promessaDeCarga: Promise<void> | null = null

  function definirUsuario(novoUsuario: Usuario | null): void {
    usuario.value = novoUsuario
  }

  function limpar(): void {
    usuario.value = null
  }

  /** Carrega a sessão uma única vez (ao abrir o app); falha deixa o usuário deslogado. */
  function garantirSessaoCarregada(): Promise<void> {
    promessaDeCarga ??= carregarSessao()
    return promessaDeCarga
  }

  async function carregarSessao(): Promise<void> {
    try {
      usuario.value = await obterSessao()
    } catch {
      usuario.value = null
    }
  }

  async function entrar(payload: PayloadLogin): Promise<void> {
    usuario.value = await entrarNaApi(payload)
  }

  async function cadastrar(payload: PayloadCadastro): Promise<void> {
    usuario.value = await cadastrarNaApi(payload)
  }

  /** Sai da conta (CA3): revoga a sessão no servidor e sempre limpa o estado local. */
  async function sair(): Promise<void> {
    try {
      await encerrarSessao()
    } catch {
      // Logout remoto é best-effort: a sessão local sempre é encerrada (CA3).
    } finally {
      usuario.value = null
    }
  }

  return {
    usuario,
    autenticado,
    definirUsuario,
    limpar,
    garantirSessaoCarregada,
    entrar,
    cadastrar,
    sair,
  }
})
