<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import Button from 'primevue/button'
import Drawer from 'primevue/drawer'
import { useSessaoStore } from '@/stores/sessao'
import { MENSAGENS } from '@/constants/mensagens'

export interface ItemMenu {
  rotulo: string
  destino: { name: string }
}

const ITENS_MENU: ItemMenu[] = [{ rotulo: 'Início', destino: { name: 'inicio' } }]

const router = useRouter()
const sessao = useSessaoStore()
const menuAberto = ref(false)
const enviandoSaida = ref(false)

async function sair(): Promise<void> {
  // US-02 CA3: revoga a sessão no servidor (POST /auth/logout) e volta ao login.
  enviandoSaida.value = true
  try {
    await sessao.sair()
  } finally {
    enviandoSaida.value = false
    void router.push({ name: 'entrar' })
  }
}
</script>

<template>
  <div class="app-layout">
    <header class="app-layout__topo">
      <Button
        class="app-layout__botao-menu"
        label="Menu"
        severity="secondary"
        variant="text"
        aria-label="Abrir menu"
        @click="menuAberto = true"
      />
      <RouterLink class="app-layout__marca" :to="{ name: 'inicio' }">Lista Mercado</RouterLink>
      <nav class="app-layout__menu" aria-label="Menu principal">
        <RouterLink
          v-for="item in ITENS_MENU"
          :key="item.rotulo"
          class="app-layout__menu-item"
          :to="item.destino"
        >
          {{ item.rotulo }}
        </RouterLink>
      </nav>
      <Button
        :label="MENSAGENS.auth.sair"
        severity="secondary"
        variant="text"
        :loading="enviandoSaida"
        aria-label="Sair da conta"
        @click="sair"
      />
    </header>
    <main class="app-layout__conteudo">
      <RouterView />
    </main>
    <Drawer v-model:visible="menuAberto" header="Menu" position="left">
      <nav class="app-layout__menu-gaveta" aria-label="Menu principal">
        <RouterLink
          v-for="item in ITENS_MENU"
          :key="item.rotulo"
          class="app-layout__menu-item"
          :to="item.destino"
          @click="menuAberto = false"
        >
          {{ item.rotulo }}
        </RouterLink>
      </nav>
    </Drawer>
  </div>
</template>

<style scoped>
.app-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-layout__topo {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 1rem;
  background: var(--p-content-background, #ffffff);
  border-bottom: 1px solid var(--p-content-border-color, #e5e7eb);
}

.app-layout__marca {
  font-weight: 700;
  font-size: 1.1rem;
  text-decoration: none;
  color: var(--p-primary-color, #10b981);
}

.app-layout__menu {
  display: flex;
  gap: 1rem;
  margin-left: 0.5rem;
}

.app-layout__menu-item {
  text-decoration: none;
  color: inherit;
  padding: 0.35rem 0.6rem;
  border-radius: 8px;
}

.app-layout__menu-item:hover {
  background: var(--p-surface-100, #f4f6f5);
}

.app-layout__topo > :last-child {
  margin-left: auto;
}

.app-layout__botao-menu {
  display: none;
}

.app-layout__conteudo {
  flex: 1;
  width: 100%;
  max-width: 64rem;
  margin: 0 auto;
  padding: 1.25rem 1rem 2rem;
}

.app-layout__menu-gaveta {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

@media (max-width: 767px) {
  .app-layout__botao-menu {
    display: inline-flex;
  }

  .app-layout__menu {
    display: none;
  }
}
</style>
