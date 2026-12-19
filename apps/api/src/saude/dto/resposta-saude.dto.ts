export const STATUS_SAUDE = {
  OK: 'ok',
  BANCO_ACESSIVEL: 'acessivel',
} as const;

export interface RespostaSaudeDto {
  readonly status: (typeof STATUS_SAUDE)['OK'];
  readonly banco: (typeof STATUS_SAUDE)['BANCO_ACESSIVEL'];
  readonly latenciaMs: number;
}

export function respostaSaudeOk(latenciaMs: number): RespostaSaudeDto {
  return {
    status: STATUS_SAUDE.OK,
    banco: STATUS_SAUDE.BANCO_ACESSIVEL,
    latenciaMs,
  };
}
