import { HttpStatus } from '@nestjs/common';
import { CODIGOS_ERRO } from '../compartilhado/erros/codigos-erro';
import { ExcecaoNegocio } from '../compartilhado/erros/excecao-negocio';
import type { RespostaSaudeDto } from './dto/resposta-saude.dto';
import { SaudeService } from './saude.service';

describe('SaudeService', () => {
  let repositorio: { medirLatenciaBanco: jest.Mock };

  beforeEach(() => {
    repositorio = { medirLatenciaBanco: jest.fn() };
  });

  function criarServico(): SaudeService {
    return new SaudeService(repositorio);
  }

  it('retorna a resposta ok com a latência do banco', async () => {
    repositorio.medirLatenciaBanco.mockResolvedValue(12);
    const resposta: RespostaSaudeDto = await criarServico().verificar();
    expect(resposta).toEqual({
      status: 'ok',
      banco: 'acessivel',
      latenciaMs: 12,
    });
  });

  it('lança BANCO_INACESSIVEL quando o banco falha', async () => {
    repositorio.medirLatenciaBanco.mockRejectedValue(
      new Error('conexão recusada'),
    );
    await expect(criarServico().verificar()).rejects.toBeInstanceOf(
      ExcecaoNegocio,
    );
  });

  it('indica código e status 503 na falha do banco', async () => {
    repositorio.medirLatenciaBanco.mockRejectedValue(
      new Error('conexão recusada'),
    );
    const erro = (await criarServico()
      .verificar()
      .catch((excecao: unknown) => excecao)) as ExcecaoNegocio;
    expect(erro.codigo).toBe(CODIGOS_ERRO.BANCO_INACESSIVEL);
    expect(erro.getStatus()).toBe(HttpStatus.SERVICE_UNAVAILABLE);
  });
});
