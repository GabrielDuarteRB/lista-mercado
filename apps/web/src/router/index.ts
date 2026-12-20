import { createRouter, createWebHistory } from 'vue-router'
import { useSessaoStore } from '@/stores/sessao'
import AppLayout from '@/layouts/AppLayout.vue'
import PublicLayout from '@/layouts/PublicLayout.vue'
import CadastroView from '@/views/CadastroView.vue'
import HomeView from '@/views/HomeView.vue'
import LoginView from '@/views/LoginView.vue'
import NaoEncontradaView from '@/views/NaoEncontradaView.vue'

declare module 'vue-router' {
  interface RouteMeta {
    exigeAutenticacao?: boolean
  }
}

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: { name: 'entrar' } },
    {
      path: '/',
      component: PublicLayout,
      children: [
        { path: 'entrar', name: 'entrar', component: LoginView },
        { path: 'cadastro', name: 'cadastro', component: CadastroView },
      ],
    },
    {
      path: '/app',
      component: AppLayout,
      meta: { exigeAutenticacao: true },
      children: [{ path: '', name: 'inicio', component: HomeView }],
    },
    { path: '/:pathMatch(.*)*', name: 'nao-encontrada', component: NaoEncontradaView },
  ],
})

/** Guarda de rotas internas (US-02 CA4): leva ao login guardando a URL de retorno. */
router.beforeEach(async (para) => {
  const sessao = useSessaoStore()
  await sessao.garantirSessaoCarregada()
  if (para.meta.exigeAutenticacao && !sessao.autenticado) {
    return { name: 'entrar', query: { retorno: para.fullPath } }
  }
  if (sessao.autenticado && (para.name === 'entrar' || para.name === 'cadastro')) {
    return { name: 'inicio' }
  }
  return true
})

export default router
