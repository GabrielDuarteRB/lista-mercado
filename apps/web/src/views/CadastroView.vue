<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Message from 'primevue/message'
import Password from 'primevue/password'
import { MENSAGENS, SENHA_MINIMA_CARACTERES } from '@/constants/mensagens'
import { emailValido } from '@/utils/validacao'
import { queryRetorno } from '@/utils/roteamento'

interface FormularioCadastro {
  nome: string
  email: string
  senha: string
}

interface ErrosCadastro {
  nome: string | null
  email: string | null
  senha: string | null
}

const rota = useRoute()

const formulario = reactive<FormularioCadastro>({ nome: '', email: '', senha: '' })
const erros = reactive<ErrosCadastro>({ nome: null, email: null, senha: null })
const formularioValido = ref(false)

function validarFormulario(): boolean {
  erros.nome = formulario.nome.trim().length > 0 ? null : MENSAGENS.campos.nomeObrigatorio
  erros.email = validarEmail()
  erros.senha = validarSenha()
  return erros.nome === null && erros.email === null && erros.senha === null
}

function validarEmail(): string | null {
  if (formulario.email.trim().length === 0) {
    return MENSAGENS.campos.emailObrigatorio
  }
  return emailValido(formulario.email) ? null : MENSAGENS.campos.emailInvalido
}

function validarSenha(): string | null {
  if (formulario.senha.length === 0) {
    return MENSAGENS.campos.senhaObrigatoria
  }
  return formulario.senha.length < SENHA_MINIMA_CARACTERES ? MENSAGENS.campos.senhaMinima : null
}

function criarConta(): void {
  formularioValido.value = false
  if (!validarFormulario()) {
    return
  }
  // TODO(US-01): integrar POST /auth/cadastro (contrato v1 congelado).
  formularioValido.value = true
}
</script>

<template>
  <section class="cartao auth-cartao" aria-labelledby="titulo-cadastro">
    <h1 id="titulo-cadastro" class="auth-cartao__titulo">Criar conta</h1>
    <form class="auth-cartao__formulario" novalidate @submit.prevent="criarConta">
      <div class="auth-cartao__campo">
        <label for="nome">Nome</label>
        <InputText
          id="nome"
          v-model="formulario.nome"
          autocomplete="name"
          :invalid="erros.nome !== null"
          :aria-invalid="erros.nome !== null || undefined"
          aria-describedby="erro-nome"
        />
        <Message
          v-if="erros.nome"
          id="erro-nome"
          severity="error"
          size="small"
          variant="simple"
          role="alert"
        >
          {{ erros.nome }}
        </Message>
      </div>
      <div class="auth-cartao__campo">
        <label for="email-cadastro">E-mail</label>
        <InputText
          id="email-cadastro"
          v-model="formulario.email"
          type="email"
          autocomplete="email"
          :invalid="erros.email !== null"
          :aria-invalid="erros.email !== null || undefined"
          aria-describedby="erro-email-cadastro"
        />
        <Message
          v-if="erros.email"
          id="erro-email-cadastro"
          severity="error"
          size="small"
          variant="simple"
          role="alert"
        >
          {{ erros.email }}
        </Message>
      </div>
      <div class="auth-cartao__campo">
        <label for="senha-cadastro">Senha</label>
        <Password
          input-id="senha-cadastro"
          v-model="formulario.senha"
          toggle-mask
          :invalid="erros.senha !== null"
          :input-props="{
            autocomplete: 'new-password',
            'aria-invalid': erros.senha !== null || undefined,
            'aria-describedby': erros.senha !== null ? 'erro-senha-cadastro' : undefined,
          }"
          fluid
        />
        <Message
          v-if="erros.senha"
          id="erro-senha-cadastro"
          severity="error"
          size="small"
          variant="simple"
          role="alert"
        >
          {{ erros.senha }}
        </Message>
        <small>Use no mínimo {{ SENHA_MINIMA_CARACTERES }} caracteres.</small>
      </div>
      <Button type="submit" label="Criar conta" fluid />
    </form>
    <Message v-if="formularioValido" severity="info" size="small" variant="simple">
      {{ MENSAGENS.telas.integracaoPendente }}
    </Message>
    <p class="auth-cartao__alternativa">
      Já tem conta?
      <RouterLink :to="{ name: 'entrar', query: queryRetorno(rota) }">Entre</RouterLink>
    </p>
  </section>
</template>
