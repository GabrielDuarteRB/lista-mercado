'use strict';

require('dotenv').config({ path: ['../../.env', '.env'] });

function lerBanco() {
  return {
    username: process.env.DB_USER ?? 'mercado',
    password: process.env.DB_PASSWORD ?? 'mercado',
    database: process.env.DB_NAME ?? 'lista_mercado',
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 5432),
    dialect: 'postgres',
    logging: false,
  };
}

module.exports = {
  development: lerBanco(),
  test: lerBanco(),
  production: lerBanco(),
};
