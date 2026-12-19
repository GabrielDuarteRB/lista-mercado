import { ArgumentsHost, NotFoundException } from '@nestjs/common';
import { CODIGOS_ERRO } from './codigos-erro';
import { ExcecaoNegocio } from './excecao-negocio';
import { FiltroExcecoesGlobal } from './filtro-excecoes-global';
import { fabricaErrosValidacao } from '../validacao/fabrica-erros-validacao';

interface RespostaSpy {
  status: jest.Mock;
  json: jest.Mock;
}

function criarHost(): { host: ArgumentsHost; resposta: RespostaSpy } {
  const resposta: RespostaSpy = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  };
  const host = {
    switchToHttp: () => ({ getResponse: () => resposta }),
  } as unknown as ArgumentsHost;
  return { host, resposta };
}

describe('FiltroExcecoesGlobal', () => {
  let filtro: FiltroExcecoesGlobal;

  beforeEach(() => {
    filtro = new FiltroExcecoesGlobal();
  });

  it('formata ExcecaoNegocio com código e mensagem próprios', () => {
    const { host, resposta } = criarHost();
    filtro.catch(new ExcecaoNegocio(CODIGOS_ERRO.BANCO_INACESSIVEL, 503), host);
    expect(resposta.status).toHaveBeenCalledWith(503);
    expect(resposta.json).toHaveBeenCalledWith({
      statusCode: 503,
      code: 'BANCO_INACESSIVEL',
      message: 'Banco de dados indisponível.',
    });
  });

  it('repassa o corpo estruturado de validação com os campos', () => {
    const excecao = fabricaErrosValidacao([
      {
        property: 'email',
        constraints: { isEmail: 'Informe um e-mail válido' },
        children: [],
      },
    ]);
    const { host, resposta } = criarHost();
    filtro.catch(excecao, host);
    expect(resposta.status).toHaveBeenCalledWith(400);
    expect(resposta.json).toHaveBeenCalledWith({
      statusCode: 400,
      code: 'ERRO_VALIDACAO',
      message: 'Dados inválidos.',
      campos: { email: ['Informe um e-mail válido'] },
    });
  });

  it('usa a mensagem centralizada para HttpException do framework', () => {
    const { host, resposta } = criarHost();
    filtro.catch(new NotFoundException(), host);
    expect(resposta.status).toHaveBeenCalledWith(404);
    expect(resposta.json).toHaveBeenCalledWith({
      statusCode: 404,
      code: 'NAO_ENCONTRADO',
      message: 'Recurso não encontrado.',
    });
  });

  it('converte erro desconhecido em erro interno sem vazar detalhes', () => {
    const { host, resposta } = criarHost();
    filtro.catch(new Error('segredo interno'), host);
    expect(resposta.status).toHaveBeenCalledWith(500);
    expect(resposta.json).toHaveBeenCalledWith({
      statusCode: 500,
      code: 'ERRO_INTERNO',
      message: 'Erro interno do servidor.',
    });
  });
});
