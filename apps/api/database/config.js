'use strict';

require('dotenv').config({ path: ['../../.env', '.env'], quiet: true });

const BANCO_PADRAO = 'lista_mercado';
const BANCO_TESTE_PADRAO = 'lista_mercado_test';

function lerBanco(variavelNomeBanco, bancoPadrao) {
  return {
    username: process.env.DB_USER ?? 'mercado',
    password: process.env.DB_PASSWORD ?? 'mercado',
    database: process.env[variavelNomeBanco] ?? bancoPadrao,
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 5432),
    dialect: 'postgres',
    logging: false,
  };
}

module.exports = {
  development: lerBanco('DB_NAME', BANCO_PADRAO),
  test: lerBanco('DB_NAME_TEST', BANCO_TESTE_PADRAO),
  production: lerBanco('DB_NAME', BANCO_PADRAO),
};
