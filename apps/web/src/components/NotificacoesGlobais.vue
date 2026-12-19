<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useToast } from 'primevue/usetoast'
import { assinarNotificacoes, type Notificacao } from '@/services/notificacao'

const TEMPO_DE_TELA_MS = 5000

const toast = useToast()
const cancelarAssinatura = ref<(() => void) | null>(null)

function lidarComNotificacao(notificacao: Notificacao): void {
  toast.add({
    severity: notificacao.severidade,
    summary: notificacao.titulo,
    detail: notificacao.detalhe,
    life: TEMPO_DE_TELA_MS,
  })
}

onMounted(() => {
  cancelarAssinatura.value = assinarNotificacoes(lidarComNotificacao)
})

onBeforeUnmount(() => {
  cancelarAssinatura.value?.()
})
</script>

<template>
  <span class="notificacoes-ponte" aria-hidden="true"></span>
</template>

<style scoped>
.notificacoes-ponte {
  display: none;
}
</style>
