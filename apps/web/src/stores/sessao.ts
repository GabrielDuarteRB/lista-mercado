import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { Usuario } from '@/types/api'

/** Sessão do usuário. O carregamento via endpoint de sessão entra com a US-02. */
export const useSessaoStore = defineStore('sessao', () => {
  const usuario = ref<Usuario | null>(null)
  const autenticado = computed(() => usuario.value !== null)

  function definirUsuario(novoUsuario: Usuario | null): void {
    usuario.value = novoUsuario
  }

  function limpar(): void {
    usuario.value = null
  }

  return { usuario, autenticado, definirUsuario, limpar }
})
