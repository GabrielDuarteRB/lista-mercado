<script setup lang="ts">
import { reactive, ref } from 'vue'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Message from 'primevue/message'
import Password from 'primevue/password'
import { MENSAGENS } from '@/constants/mensagens'

interface FormularioLogin {
  email: string
  senha: string
}

interface ErrosLogin {
  email: string | null
  senha: string | null
}

const formulario = reactive<FormularioLogin>({ email: '', senha: '' })
const erros = reactive<ErrosLogin>({ email: null, senha: null })
const formularioValido = ref(false)

function validarFormulario(): boolean {
  erros.email = formulario.email.trim().length > 0 ? null : MENSAGENS.campos.emailObrigatorio
  erros.senha = formulario.senha.length > 0 ? null : MENSAGENS.campos.senhaObrigatoria
  return erros.email === null && erros.senha === null
}

function entrar(): void {
  formularioValido.value = false
  if (!validarFormulario()) {
    return
  }
  // TODO(US-02): chamar POST /auth/login e navegar para a URL de retorno quando o contrato for congelado.
  formularioValido.value = true
}
</script>

<template>
  <section class="cartao auth-cartao" aria-labelledby="titulo-entrar">
    <h1 id="titulo-entrar" class="auth-cartao__titulo">Entrar</h1>
    <form class="auth-cartao__formulario" novalidate @submit.prevent="entrar">
      <div class="auth-cartao__campo">
        <label for="email">E-mail</label>
        <InputText
          id="email"
          v-model="formulario.email"
          type="email"
          autocomplete="email"
          :invalid="erros.email !== null"
          :aria-invalid="erros.email !== null"
          aria-describedby="erro-email"
        />
        <Message
          v-if="erros.email"
          id="erro-email"
          severity="error"
          size="small"
          variant="simple"
          role="alert"
        >
          {{ erros.email }}
        </Message>
      </div>
      <div class="auth-cartao__campo">
        <label for="senha">Senha</label>
        <Password
          input-id="senha"
          v-model="formulario.senha"
          :feedback="false"
          toggle-mask
          autocomplete="current-password"
          :invalid="erros.senha !== null"
          :aria-invalid="erros.senha !== null"
          aria-describedby="erro-senha"
          fluid
        />
        <Message
          v-if="erros.senha"
          id="erro-senha"
          severity="error"
          size="small"
          variant="simple"
          role="alert"
        >
          {{ erros.senha }}
        </Message>
      </div>
      <Button type="submit" label="Entrar" fluid />
    </form>
    <Message v-if="formularioValido" severity="info" size="small" variant="simple">
      {{ MENSAGENS.telas.integracaoPendente }}
    </Message>
    <p class="auth-cartao__alternativa">
      Não tem conta? <RouterLink to="/cadastro">Cadastre-se</RouterLink>
    </p>
  </section>
</template>
