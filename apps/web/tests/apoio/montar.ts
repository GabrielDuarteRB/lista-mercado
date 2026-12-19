import type { Plugin } from 'vue'
import { mount } from '@vue/test-utils'
import PrimeVue from 'primevue/config'
import { localePtBr } from '@/config/locale-pt-br'
import { presetMercado } from '@/themes/preset'

const pluginPrimeVue: Plugin = {
  install(app) {
    app.use(PrimeVue, {
      theme: { preset: presetMercado },
      locale: localePtBr,
    })
  },
}

export function montar(
  componente: Parameters<typeof mount>[0],
  plugins: Plugin[] = [],
  stubs: Record<string, boolean> = {},
) {
  return mount(componente, {
    global: {
      plugins: [pluginPrimeVue, ...plugins],
      stubs,
    },
  })
}
