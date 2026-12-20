<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Message from 'primevue/message'
import Password from 'primevue/password'
import { MENSAGENS } from '@/constants/mensagens'
import { useSessaoStore } from '@/stores/sessao'
import { mensagemDeErroApi } from '@/utils/erros-api'
import { destinoAposAutenticar, queryRetorno } from '@/utils/roteamento'

interface FormularioLogin {
  email: string
  senha: string
}

interface ErrosLogin {
  email: string | null
  senha: string | null
  geral: string | null
}

const rota = useRoute()
const router = useRouter()
const sessao = useSessaoStore()

const formulario = reactive<FormularioLogin>({ email: '', senha: '' })
const erros = reactive<ErrosLogin>({ email: null, senha: null, geral: null })
const enviando = ref(false)

function validarFormulario(): boolean {
  erros.email = formulario.email.trim().length > 0 ? null : MENSAGENS.campos.emailObrigatorio
  erros.senha = formulario.senha.length > 0 ? null : MENSAGENS.campos.senhaObrigatoria
  return erros.email === null && erros.senha === null
}

async function entrar(): Promise<void> {
  erros.geral = null
  if (!validarFormulario()) {
    return
  }
  enviando.value = true
  try {
    await sessao.entrar({ email: formulario.email.trim(), senha: formulario.senha })
    await router.push(destinoAposAutenticar(rota))
  } catch (erro) {
    erros.geral = mensagemDeErroApi(erro)
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <section class="cartao auth-cartao" aria-labelledby="titulo-entrar">
    <h1 id="titulo-entrar" class="auth-cartao__titulo">Entrar</h1>
    <form class="auth-cartao__formulario" novalidate @submit.prevent="entrar">
      <Message
        v-if="erros.geral"
        severity="error"
        size="small"
        variant="simple"
        role="alert"
        aria-live="assertive"
      >
        {{ erros.geral }}
      </Message>
      <div class="auth-cartao__campo">
        <label for="email">E-mail</label>
        <InputText
          id="email"
          v-model="formulario.email"
          type="email"
          autocomplete="email"
          :invalid="erros.email !== null"
          :aria-invalid="erros.email !== null || undefined"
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
          :invalid="erros.senha !== null"
          :input-props="{
            autocomplete: 'current-password',
            'aria-invalid': erros.senha !== null || undefined,
            'aria-describedby': erros.senha !== null ? 'erro-senha' : undefined,
          }"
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
      <Button type="submit" label="Entrar" :loading="enviando" fluid />
    </form>
    <p class="auth-cartao__alternativa">
      Não tem conta?
      <RouterLink :to="{ name: 'cadastro', query: queryRetorno(rota) }">Cadastre-se</RouterLink>
    </p>
  </section>
</template>
