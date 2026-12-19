<script setup lang="ts">
import { ref } from 'vue'
import DatePicker from 'primevue/datepicker'
import Message from 'primevue/message'
import Select from 'primevue/select'
import { MENSAGENS } from '@/constants/mensagens'

interface OpcaoCategoria {
  rotulo: string
  valor: string
}

const OPCOES_CATEGORIA: OpcaoCategoria[] = [{ rotulo: 'Todas as categorias', valor: 'todas' }]

const categoriaSelecionada = ref<OpcaoCategoria | null>(OPCOES_CATEGORIA[0] ?? null)
const dataReferencia = ref<Date | null>(null)
</script>

<template>
  <div class="pagina-inicio">
    <section class="cartao" aria-labelledby="titulo-grupos">
      <h1 id="titulo-grupos" class="cartao__titulo">Meus grupos</h1>
      <Message severity="info" variant="simple">{{ MENSAGENS.telas.inicioVazio }}</Message>
    </section>
    <section class="cartao" aria-labelledby="titulo-componentes">
      <h2 id="titulo-componentes" class="cartao__titulo">Componentes base</h2>
      <p class="cartao__ajuda">
        Amostra dos componentes PrimeVue v4 exigidos pela T-01 (Select e DatePicker). Os filtros
        reais entram com o Painel (US-20) e as datas de compra (US-12).
      </p>
      <div class="pagina-inicio__filtros">
        <div class="auth-cartao__campo">
          <label for="filtro-categoria">Categoria</label>
          <Select
            id="filtro-categoria"
            v-model="categoriaSelecionada"
            :options="OPCOES_CATEGORIA"
            option-label="rotulo"
            option-value="valor"
            placeholder="Categoria"
          />
        </div>
        <div class="auth-cartao__campo">
          <label for="filtro-data">Data de referência</label>
          <DatePicker
            id="filtro-data"
            v-model="dataReferencia"
            placeholder="dd/mm/aaaa"
            date-format="dd/mm/yy"
          />
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.pagina-inicio__filtros {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.pagina-inicio__filtros > .auth-cartao__campo {
  flex: 1 1 14rem;
}
</style>
