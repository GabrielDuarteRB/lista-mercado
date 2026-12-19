import { createApp } from 'vue'
import { createPinia } from 'pinia'
import PrimeVue from 'primevue/config'
import ConfirmationService from 'primevue/confirmationservice'
import ToastService from 'primevue/toastservice'

import App from './App.vue'
import router from './router'
import { API_ENDPOINTS } from './api/endpoints'
import { http, registrarInterceptadorAuth } from './api/http'
import { localePtBr } from './config/locale-pt-br'
import { notificar } from './services/notificacao'
import { presetMercado } from './themes/preset'

import './assets/base.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(PrimeVue, {
  theme: {
    preset: presetMercado,
    options: { darkModeSelector: '.app-escuro' },
  },
  locale: localePtBr,
})
app.use(ToastService)
app.use(ConfirmationService)

registrarInterceptadorAuth(http, {
  renovarSessao: () =>
    http
      .post(API_ENDPOINTS.auth.refresh)
      .then(() => true)
      .catch(() => false),
  irParaLogin: () => {
    void router.push({ name: 'entrar' })
  },
  notificarSemPermissao: (mensagem) => {
    notificar({ severidade: 'warn', titulo: mensagem })
  },
})

app.mount('#app')
