import type { Provider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { criarTokenDI } from '../compartilhado/di/tokens';
import type { VariaveisAmbiente } from './variaveis-ambiente';

export interface ConfiguracaoApp {
  readonly ambiente: VariaveisAmbiente['NODE_ENV'];
  readonly port: number;
  readonly fusoHorarioNegocio: string;
  readonly corsOrigins: readonly string[];
  readonly cookies: {
    readonly sameSite: VariaveisAmbiente['COOKIE_SAMESITE'];
    readonly secure: boolean;
  };
}

export const CONFIGURACAO_APP =
  criarTokenDI<ConfiguracaoApp>('ConfiguracaoApp');

export const PROVEDOR_CONFIGURACAO_APP: Provider = {
  provide: CONFIGURACAO_APP,
  inject: [ConfigService],
  useFactory: (
    config: ConfigService<VariaveisAmbiente, true>,
  ): ConfiguracaoApp => ({
    ambiente: config.get('NODE_ENV', { infer: true }),
    port: config.get('PORT', { infer: true }),
    fusoHorarioNegocio: config.get('FUSO_HORARIO_NEGOCIO', { infer: true }),
    corsOrigins: config
      .get('CORS_ORIGINS', { infer: true })
      .split(',')
      .map((origem) => origem.trim())
      .filter((origem) => origem.length > 0),
    cookies: {
      sameSite: config.get('COOKIE_SAMESITE', { infer: true }),
      secure:
        config.get('NODE_ENV', { infer: true }) !== 'development' ||
        config.get('COOKIE_SECURE', { infer: true }) === 'true',
    },
  }),
};
