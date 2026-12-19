import { API_BASE_URL_PADRAO } from '@/api/endpoints'

export interface Ambiente {
  apiBaseUrl: string
}

function lerAmbiente(): Ambiente {
  const urlConfigurada = import.meta.env.VITE_API_BASE_URL
  const apiBaseUrl =
    typeof urlConfigurada === 'string' && urlConfigurada.trim().length > 0
      ? urlConfigurada.trim()
      : API_BASE_URL_PADRAO
  return { apiBaseUrl }
}

export const ambiente: Ambiente = lerAmbiente()
