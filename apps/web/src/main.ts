import { createApp } from 'vue'
import { createPinia } from 'pinia'
import PrimeVue from 'primevue/config'
import ConfirmationService from 'primevue/confirmationservice'
import ToastService from 'primevue/toastservice'

import App from './App.vue'
import router from './router'
import { configurarInterceptadorSessao } from './api/interceptador'
import { localePtBr } from './config/locale-pt-br'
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

configurarInterceptadorSessao(router)

app.mount('#app')
