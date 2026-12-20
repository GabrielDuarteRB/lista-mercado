import type { ValidationError } from 'class-validator';
import { CODIGOS_ERRO } from '../erros/codigos-erro';
import { fabricaErrosValidacao } from './fabrica-erros-validacao';

function criarErroValidacao(
  propriedade: string,
  mensagens: Record<string, string>,
): ValidationError {
  return {
    property: propriedade,
    constraints: mensagens,
    children: [],
  } satisfies ValidationError;
}

describe('fabricaErrosValidacao', () => {
  it('agrupa as mensagens por campo do DTO', () => {
    const excecao = fabricaErrosValidacao([
      criarErroValidacao('nome', { isNotEmpty: 'nome é obrigatório' }),
      criarErroValidacao('senha', { minLength: 'senha curta' }),
    ]);
    const resposta = excecao.getResponse() as Record<string, unknown>;
    expect(resposta).toEqual({
      statusCode: 400,
      code: CODIGOS_ERRO.ERRO_VALIDACAO,
      message: 'Dados inválidos',
      campos: {
        nome: ['nome é obrigatório'],
        senha: ['senha curta'],
      },
    });
  });

  it('aninha campos de subobjetos com prefixo', () => {
    const excecao = fabricaErrosValidacao([
      {
        property: 'endereco',
        children: [
          criarErroValidacao('cidade', { isNotEmpty: 'cidade é obrigatória' }),
        ],
      },
    ]);
    const resposta = excecao.getResponse() as Record<string, unknown>;
    expect(resposta.campos).toEqual({
      'endereco.cidade': ['cidade é obrigatória'],
    });
  });

  it('traduz a mensagem de propriedade não permitida para PT-BR', () => {
    const excecao = fabricaErrosValidacao([
      criarErroValidacao('campoExtra', {
        whitelistValidation: 'property campoExtra should not exist',
      }),
    ]);
    const resposta = excecao.getResponse() as Record<string, unknown>;
    expect(resposta.campos).toEqual({ campoExtra: ['Campo não permitido'] });
  });
});
