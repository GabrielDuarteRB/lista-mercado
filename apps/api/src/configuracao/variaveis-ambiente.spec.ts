import { validarVariaveisAmbiente } from './variaveis-ambiente';

const CONFIG_BASE: Record<string, unknown> = {
  DB_HOST: 'localhost',
  DB_USER: 'mercado',
  DB_PASSWORD: 'senha',
  DB_NAME: 'lista_mercado',
  AUTH_TOKEN_SEGREDO: 'segredo-de-teste-unitario',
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
    expect(variaveis.DB_NAME_TEST).toBe('lista_mercado_test');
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

  it('exige DB_NAME fora do ambiente de teste', () => {
    const semNomeBanco = { ...CONFIG_BASE };
    delete semNomeBanco.DB_NAME;
    expect(() => validarVariaveisAmbiente(semNomeBanco)).toThrow(/DB_NAME/);
  });

  it('aceita DB_NAME ausente no ambiente de teste', () => {
    const semNomeBanco = { ...CONFIG_BASE };
    delete semNomeBanco.DB_NAME;
    const variaveis = validarVariaveisAmbiente({
      ...semNomeBanco,
      NODE_ENV: 'test',
    });
    expect(variaveis.DB_NAME).toBeUndefined();
    expect(variaveis.DB_NAME_TEST).toBe('lista_mercado_test');
  });

  describe.each(['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'])(
    'campo obrigatório %s',
    (campo) => {
      it('rejeita valor vazio', () => {
        expect(() =>
          validarVariaveisAmbiente({ ...CONFIG_BASE, [campo]: '' }),
        ).toThrow(new RegExp(campo));
      });
    },
  );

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

  it('limita PORT à faixa 1 a 65535', () => {
    expect(() => validarVariaveisAmbiente({ ...CONFIG_BASE, PORT: 0 })).toThrow(
      /PORT/,
    );
    expect(() =>
      validarVariaveisAmbiente({ ...CONFIG_BASE, PORT: 65536 }),
    ).toThrow(/PORT/);
    expect(validarVariaveisAmbiente({ ...CONFIG_BASE, PORT: 65535 }).PORT).toBe(
      65535,
    );
  });

  it('limita DB_PORT à faixa 1 a 65535', () => {
    expect(() =>
      validarVariaveisAmbiente({ ...CONFIG_BASE, DB_PORT: 99999 }),
    ).toThrow(/DB_PORT/);
  });

  it('rejeita fuso horário inválido', () => {
    expect(() =>
      validarVariaveisAmbiente({
        ...CONFIG_BASE,
        FUSO_HORARIO_NEGOCIO: 'Marte/Olympus',
      }),
    ).toThrow(/FUSO_HORARIO_NEGOCIO/);
  });

  it('rejeita SameSite none sem Secure em development', () => {
    expect(() =>
      validarVariaveisAmbiente({
        ...CONFIG_BASE,
        COOKIE_SAMESITE: 'none',
        COOKIE_SECURE: 'false',
      }),
    ).toThrow(/COOKIE_SAMESITE=none exige Secure/);
  });

  it('aceita SameSite none com COOKIE_SECURE=true', () => {
    const variaveis = validarVariaveisAmbiente({
      ...CONFIG_BASE,
      COOKIE_SAMESITE: 'none',
      COOKIE_SECURE: 'true',
    });
    expect(variaveis.COOKIE_SAMESITE).toBe('none');
  });

  it('aceita SameSite none em teste mesmo sem COOKIE_SECURE', () => {
    const variaveis = validarVariaveisAmbiente({
      ...CONFIG_BASE,
      NODE_ENV: 'test',
      COOKIE_SAMESITE: 'none',
      COOKIE_SECURE: 'false',
    });
    expect(variaveis.NODE_ENV).toBe('test');
  });

  it('aceita SameSite none em produção mesmo sem COOKIE_SECURE', () => {
    const variaveis = validarVariaveisAmbiente({
      ...CONFIG_BASE,
      NODE_ENV: 'production',
      COOKIE_SAMESITE: 'none',
      COOKIE_SECURE: 'false',
    });
    expect(variaveis.NODE_ENV).toBe('production');
  });

  it('aceita fuso horário IANA válido', () => {
    const variaveis = validarVariaveisAmbiente({
      ...CONFIG_BASE,
      FUSO_HORARIO_NEGOCIO: 'Europe/Warsaw',
    });
    expect(variaveis.FUSO_HORARIO_NEGOCIO).toBe('Europe/Warsaw');
  });
});
