import { emailValido } from '@/utils/validacao'

describe('validação de e-mail', () => {
  it('aceita e-mails com formato válido', () => {
    expect(emailValido('ana@exemplo.com')).toBe(true)
    expect(emailValido(' ana@exemplo.com ')).toBe(true)
  })

  it('recusa e-mails com formato inválido', () => {
    expect(emailValido('ana-exemplo.com')).toBe(false)
    expect(emailValido('ana @exemplo.com')).toBe(false)
    expect(emailValido('ana@exemplo')).toBe(false)
    expect(emailValido('')).toBe(false)
  })
})
