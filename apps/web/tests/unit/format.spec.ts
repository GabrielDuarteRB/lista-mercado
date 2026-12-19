import { formatarData, formatarDataHora, formatarDecimal, formatarMoeda } from '@/utils/format'

describe('formatação pt-BR', () => {
  it('formata moeda em reais', () => {
    expect(formatarMoeda(1234.5)).toBe('R$ 1.234,50')
    expect(formatarMoeda(0)).toBe('R$ 0,00')
    expect(formatarMoeda(98.5)).toBe('R$ 98,50')
  })

  it('formata decimais com vírgula', () => {
    expect(formatarDecimal(9.5)).toBe('9,50')
    expect(formatarDecimal(11.36, 0)).toBe('11')
  })

  it('formata datas no fuso America/Sao_Paulo', () => {
    expect(formatarData('2026-12-19T12:00:00Z')).toBe('19/12/2026')
    expect(formatarDataHora('2026-12-19T23:30:00Z')).toBe('19/12/2026 20:30')
  })

  it('usa o dia local quando a data passa da meia-noite no fuso de negócio', () => {
    expect(formatarData('2026-12-20T02:30:00Z')).toBe('19/12/2026')
  })
})
