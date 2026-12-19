import { createRequire } from 'node:module';

interface ConfigBanco {
  database: string;
}

type ConfigCli = Record<string, ConfigBanco>;

function carregarConfigCli(): ConfigCli {
  jest.resetModules();
  const requerir = createRequire(__filename);
  return requerir('../database/config.js') as ConfigCli;
}

describe('ambiente test do sequelize-cli (database/config.js)', () => {
  const nomeBancoOriginal = process.env.DB_NAME;

  afterEach(() => {
    delete process.env.DB_NAME_TEST;
    if (nomeBancoOriginal === undefined) {
      delete process.env.DB_NAME;
    } else {
      process.env.DB_NAME = nomeBancoOriginal;
    }
    jest.resetModules();
  });

  it('isola o banco de teste do banco de desenvolvimento por padrão', () => {
    delete process.env.DB_NAME_TEST;
    delete process.env.DB_NAME;
    const config = carregarConfigCli();
    expect(config.test.database).toBe('lista_mercado_test');
    expect(config.development.database).toBe('lista_mercado');
    expect(config.test.database).not.toBe(config.development.database);
  });

  it('permite apontar o banco de teste via DB_NAME_TEST', () => {
    process.env.DB_NAME_TEST = 'banco_de_teste_custom';
    const config = carregarConfigCli();
    expect(config.test.database).toBe('banco_de_teste_custom');
    expect(config.development.database).not.toBe('banco_de_teste_custom');
  });
});
