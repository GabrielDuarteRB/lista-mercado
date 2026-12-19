const LOCALIDADE = 'pt-BR'
const MOEDA = 'BRL'
const FUSO_DE_NEGOCIO = 'America/Sao_Paulo'

/** Formata valores em reais: 1234.5 -> "R$ 1.234,50". */
export function formatarMoeda(valor: number): string {
  const formatado = new Intl.NumberFormat(LOCALIDADE, {
    style: 'currency',
    currency: MOEDA,
  }).format(valor)
  return formatado.replace(/\u00A0/g, ' ')
}

/** Formata decimais com vírgula: 9.5 -> "9,50". */
export function formatarDecimal(valor: number, casasDecimais = 2): string {
  return new Intl.NumberFormat(LOCALIDADE, {
    minimumFractionDigits: casasDecimais,
    maximumFractionDigits: casasDecimais,
  }).format(valor)
}

/** Formata data no fuso de negócio (America/Sao_Paulo): "19/12/2026". */
export function formatarData(data: Date | string): string {
  return new Intl.DateTimeFormat(LOCALIDADE, {
    timeZone: FUSO_DE_NEGOCIO,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(converterParaData(data))
}

/** Formata data e hora no fuso de negócio (America/Sao_Paulo): "19/12/2026 20:30". */
export function formatarDataHora(data: Date | string): string {
  const dataObjeto = converterParaData(data)
  const hora = new Intl.DateTimeFormat(LOCALIDADE, {
    timeZone: FUSO_DE_NEGOCIO,
    hour: '2-digit',
    minute: '2-digit',
  }).format(dataObjeto)
  return `${formatarData(dataObjeto)} ${hora}`
}

function converterParaData(data: Date | string): Date {
  return typeof data === 'string' ? new Date(data) : data
}
