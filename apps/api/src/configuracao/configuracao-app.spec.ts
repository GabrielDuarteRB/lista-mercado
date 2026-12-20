import { ConfigService } from '@nestjs/config';
import type { VariaveisAmbiente } from './variaveis-ambiente';
import {
  CONFIGURACAO_APP,
  PROVEDOR_CONFIGURACAO_APP,
} from './configuracao-app';
import type { ConfiguracaoApp } from './configuracao-app';

function carregarConfiguracao(
  variaveis: Partial<VariaveisAmbiente>,
): ConfiguracaoApp {
  const config = new ConfigService<VariaveisAmbiente, true>({
    NODE_ENV: 'development',
    COOKIE_SECURE: 'false',
    COOKIE_SAMESITE: 'lax',
    CORS_ORIGINS: 'http://localhost:5173',
    ...variaveis,
  });
  const provedor = PROVEDOR_CONFIGURACAO_APP;
  const fabrica = provedor.useFactory as (
    servico: ConfigService<VariaveisAmbiente, true>,
  ) => ConfiguracaoApp;
  return fabrica(config);
}

describe('ConfiguracaoApp (cookies)', () => {
  it('força Secure em produção mesmo com COOKIE_SECURE=false', () => {
    const configuracao = carregarConfiguracao({
      NODE_ENV: 'production',
      COOKIE_SECURE: 'false',
    });
    expect(configuracao.cookies.secure).toBe(true);
  });

  it('força Secure em teste mesmo com COOKIE_SECURE=false', () => {
    const configuracao = carregarConfiguracao({
      NODE_ENV: 'test',
      COOKIE_SECURE: 'false',
    });
    expect(configuracao.cookies.secure).toBe(true);
  });

  it('usa COOKIE_SECURE em development', () => {
    expect(
      carregarConfiguracao({ NODE_ENV: 'development', COOKIE_SECURE: 'true' })
        .cookies.secure,
    ).toBe(true);
    expect(
      carregarConfiguracao({ NODE_ENV: 'development', COOKIE_SECURE: 'false' })
        .cookies.secure,
    ).toBe(false);
  });

  it('expõe o token de DI da configuração', () => {
    expect(typeof CONFIGURACAO_APP).toBe('symbol');
  });
});
