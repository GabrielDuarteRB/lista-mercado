<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Message from 'primevue/message'
import Password from 'primevue/password'
import { CODIGOS_ERRO, MENSAGENS, SENHA_MINIMA_CARACTERES } from '@/constants/mensagens'
import { useSessaoStore } from '@/stores/sessao'
import { codigoErroApi, mensagemDeCampoApi, mensagemDeErroApi } from '@/utils/erros-api'
import { emailValido } from '@/utils/validacao'
import { destinoAposAutenticar, queryRetorno } from '@/utils/roteamento'

interface FormularioCadastro {
  nome: string
  email: string
  senha: string
}

interface ErrosCadastro {
  nome: string | null
  email: string | null
  senha: string | null
  geral: string | null
}

const rota = useRoute()
const router = useRouter()
const sessao = useSessaoStore()

const formulario = reactive<FormularioCadastro>({ nome: '', email: '', senha: '' })
const erros = reactive<ErrosCadastro>({ nome: null, email: null, senha: null, geral: null })
const enviando = ref(false)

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

/** Aplica os erros da API: por campo (400) e e-mail em uso (409), com mensagem geral de reserva. */
function aplicarErrosDaApi(erro: unknown): void {
  erros.nome = mensagemDeCampoApi(erro, 'nome')
  erros.email = mensagemDeCampoApi(erro, 'email')
  erros.senha = mensagemDeCampoApi(erro, 'senha')
  if (codigoErroApi(erro) === CODIGOS_ERRO.emailEmUso) {
    erros.email = MENSAGENS.auth.emailEmUso
  }
  erros.geral =
    erros.nome === null && erros.email === null && erros.senha === null
      ? mensagemDeErroApi(erro)
      : null
}

async function criarConta(): Promise<void> {
  erros.geral = null
  if (!validarFormulario()) {
    return
  }
  enviando.value = true
  try {
    await sessao.cadastrar({
      nome: formulario.nome.trim(),
      email: formulario.email.trim(),
      senha: formulario.senha,
    })
    await router.push(destinoAposAutenticar(rota))
  } catch (erro) {
    aplicarErrosDaApi(erro)
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <section class="cartao auth-cartao" aria-labelledby="titulo-cadastro">
    <h1 id="titulo-cadastro" class="auth-cartao__titulo">Criar conta</h1>
    <form class="auth-cartao__formulario" novalidate @submit.prevent="criarConta">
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
      <Button type="submit" label="Criar conta" :loading="enviando" fluid />
    </form>
    <p class="auth-cartao__alternativa">
      Já tem conta?
      <RouterLink :to="{ name: 'entrar', query: queryRetorno(rota) }">Entre</RouterLink>
    </p>
  </section>
</template>
