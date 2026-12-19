import DatePicker from 'primevue/datepicker'
import Select from 'primevue/select'
import HomeView from '@/views/HomeView.vue'
import { montar } from '../apoio/montar'

describe('tela inicial (Meus grupos)', () => {
  it('mostra a seção de grupos', () => {
    const wrapper = montar(HomeView, [], { RouterLink: true })

    expect(wrapper.text()).toContain('Meus grupos')
  })

  it('usa os componentes base Select e DatePicker', () => {
    const wrapper = montar(HomeView, [], { RouterLink: true })

    expect(wrapper.findComponent(Select).exists()).toBe(true)
    expect(wrapper.findComponent(DatePicker).exists()).toBe(true)
  })
})
