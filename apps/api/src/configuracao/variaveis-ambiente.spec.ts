import { validarVariaveisAmbiente } from './variaveis-ambiente';

const CONFIG_BASE = {
  DB_HOST: 'localhost',
  DB_USER: 'mercado',
  DB_PASSWORD: 'senha',
  DB_NAME: 'lista_mercado',
};

describe('validarVariaveisAmbiente', () => {
  it('aplica os valores padrão das variáveis opcionais', () => {
    const variaveis = validarVariaveisAmbiente({ ...CONFIG_BASE });
    expect(variaveis.NODE_ENV).toBe('development');
    expect(variaveis.PORT).toBe(3000);
    expect(variaveis.FUSO_HORARIO_NEGOCIO).toBe('America/Sao_Paulo');
    expect(variaveis.CORS_ORIGINS).toBe('http://localhost:5173');
    expect(variaveis.COOKIE_SAMESITE).toBe('lax');
    expect(variaveis.COOKIE_SECURE).toBe('false');
  });

  it('converte strings numéricas vindas do ambiente', () => {
    const variaveis = validarVariaveisAmbiente({
      ...CONFIG_BASE,
      PORT: '3001',
      DB_PORT: '5433',
    });
    expect(variaveis.PORT).toBe(3001);
    expect(variaveis.DB_PORT).toBe(5433);
  });

  it('falha listando as variáveis obrigatórias ausentes', () => {
    expect(() => validarVariaveisAmbiente({ PORT: 3000 })).toThrow(/DB_HOST/);
  });

  it('rejeita ambiente desconhecido', () => {
    expect(() =>
      validarVariaveisAmbiente({ ...CONFIG_BASE, NODE_ENV: 'staging' }),
    ).toThrow(/NODE_ENV/);
  });

  it('rejeita SameSite de cookie inválido', () => {
    expect(() =>
      validarVariaveisAmbiente({ ...CONFIG_BASE, COOKIE_SAMESITE: 'solto' }),
    ).toThrow(/COOKIE_SAMESITE/);
  });
});
