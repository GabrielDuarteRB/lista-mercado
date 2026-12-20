import './setup-jest';

process.env.NODE_ENV = 'test';
process.env.AUTH_TOKEN_SEGREDO ??= 'segredo-usado-apenas-nos-testes';
// Isca: nome de banco inexistente de propósito; o e2e falha se a seleção do banco regredir para DB_NAME.
process.env.DB_NAME = 'banco_isca_e2e';
