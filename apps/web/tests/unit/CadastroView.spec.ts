import CadastroView from '@/views/CadastroView.vue'
import { MENSAGENS } from '@/constants/mensagens'
import { montar } from '../apoio/montar'

describe('tela de cadastro (base da US-01)', () => {
  it('mostra os campos e o botão de criar conta', () => {
    const wrapper = montar(CadastroView, [], { RouterLink: true })

    expect(wrapper.find('input#nome').exists()).toBe(true)
    expect(wrapper.find('input#email-cadastro').exists()).toBe(true)
    expect(wrapper.find('input#senha-cadastro').exists()).toBe(true)
    expect(wrapper.find('button[type="submit"]').exists()).toBe(true)
  })

  it('mostra qual campo falta preencher quando o formulário vai vazio', async () => {
    const wrapper = montar(CadastroView, [], { RouterLink: true })

    await wrapper.find('form').trigger('submit')

    expect(wrapper.text()).toContain(MENSAGENS.campos.nomeObrigatorio)
    expect(wrapper.text()).toContain(MENSAGENS.campos.emailObrigatorio)
    expect(wrapper.text()).toContain(MENSAGENS.campos.senhaObrigatoria)
  })

  it('mostra mensagem de e-mail inválido', async () => {
    const wrapper = montar(CadastroView, [], { RouterLink: true })

    await wrapper.find('input#nome').setValue('Ana')
    await wrapper.find('input#email-cadastro').setValue('ana-exemplo.com')
    await wrapper.find('input#senha-cadastro').setValue('123456')
    await wrapper.find('form').trigger('submit')

    expect(wrapper.text()).toContain(MENSAGENS.campos.emailInvalido)
  })

  it('mostra a regra de senha mínima', async () => {
    const wrapper = montar(CadastroView, [], { RouterLink: true })

    await wrapper.find('input#nome').setValue('Ana')
    await wrapper.find('input#email-cadastro').setValue('ana@exemplo.com')
    await wrapper.find('input#senha-cadastro').setValue('123')
    await wrapper.find('form').trigger('submit')

    expect(wrapper.text()).toContain(MENSAGENS.campos.senhaMinima)
  })

  it('mostra aviso de integração pendente quando o formulário é válido', async () => {
    const wrapper = montar(CadastroView, [], { RouterLink: true })

    await wrapper.find('input#nome').setValue('Ana')
    await wrapper.find('input#email-cadastro').setValue('ana@exemplo.com')
    await wrapper.find('input#senha-cadastro').setValue('123456')
    await wrapper.find('form').trigger('submit')

    expect(wrapper.text()).toContain(MENSAGENS.telas.integracaoPendente)
  })
})
