import LoginView from '@/views/LoginView.vue'
import { MENSAGENS } from '@/constants/mensagens'
import { montar } from '../apoio/montar'

describe('tela de login (base da US-02)', () => {
  it('mostra os campos e o botão de entrar', () => {
    const wrapper = montar(LoginView, [], { RouterLink: true })

    expect(wrapper.find('input#email').exists()).toBe(true)
    expect(wrapper.find('input#senha').exists()).toBe(true)
    expect(wrapper.find('button[type="submit"]').exists()).toBe(true)
  })

  it('mostra mensagem por campo quando o formulário vai vazio', async () => {
    const wrapper = montar(LoginView, [], { RouterLink: true })

    await wrapper.find('form').trigger('submit')

    expect(wrapper.text()).toContain(MENSAGENS.campos.emailObrigatorio)
    expect(wrapper.text()).toContain(MENSAGENS.campos.senhaObrigatoria)
  })

  it('mostra aviso de integração pendente quando o formulário é válido', async () => {
    const wrapper = montar(LoginView, [], { RouterLink: true })

    await wrapper.find('input#email').setValue('ana@exemplo.com')
    await wrapper.find('input#senha').setValue('123456')
    await wrapper.find('form').trigger('submit')

    expect(wrapper.text()).toContain(MENSAGENS.telas.integracaoPendente)
  })
})
