import { AMBIENTE_TESTE } from '../configuracao/variaveis-ambiente';
import { selecionarNomeBanco } from './modulo-banco';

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
