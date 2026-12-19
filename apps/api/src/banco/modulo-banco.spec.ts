import { ConfigService } from '@nestjs/config';
import { AMBIENTE_TESTE } from '../configuracao/variaveis-ambiente';
import type { VariaveisAmbiente } from '../configuracao/variaveis-ambiente';
import { fabricaOpcoesBanco, selecionarNomeBanco } from './modulo-banco';

describe('selecionarNomeBanco', () => {
  it('usa o banco de teste quando o ambiente é test', () => {
    expect(
      selecionarNomeBanco(
        AMBIENTE_TESTE,
        'lista_mercado',
        'lista_mercado_test',
      ),
    ).toBe('lista_mercado_test');
  });

  it('usa o banco padrão em development', () => {
    expect(
      selecionarNomeBanco('development', 'lista_mercado', 'lista_mercado_test'),
    ).toBe('lista_mercado');
  });

  it('usa o banco padrão em production', () => {
    expect(
      selecionarNomeBanco('production', 'lista_mercado', 'lista_mercado_test'),
    ).toBe('lista_mercado');
  });
});

describe('fabricaOpcoesBanco', () => {
  function criarConfig(
    variaveis: Partial<VariaveisAmbiente>,
  ): ConfigService<VariaveisAmbiente, true> {
    return new ConfigService<VariaveisAmbiente, true>({
      NODE_ENV: 'test',
      DB_HOST: 'localhost',
      DB_PORT: 5432,
      DB_USER: 'mercado',
      DB_PASSWORD: 'senha',
      DB_NAME: 'lista_mercado',
      DB_NAME_TEST: 'lista_mercado_test',
      ...variaveis,
    });
  }

  it('conecta em DB_NAME_TEST no ambiente de teste, mesmo com DB_NAME distinto', () => {
    const config = criarConfig({
      NODE_ENV: 'test',
      DB_NAME: 'lista_mercado',
      DB_NAME_TEST: 'lista_mercado_test',
    });
    expect(fabricaOpcoesBanco(config).database).toBe('lista_mercado_test');
  });

  it('conecta em DB_NAME fora do ambiente de teste', () => {
    const config = criarConfig({
      NODE_ENV: 'development',
      DB_NAME: 'lista_mercado',
      DB_NAME_TEST: 'lista_mercado_test',
    });
    expect(fabricaOpcoesBanco(config).database).toBe('lista_mercado');
  });
});
