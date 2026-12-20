import { ConfigService } from '@nestjs/config';
import type { VariaveisAmbiente } from '../configuracao/variaveis-ambiente';
import type { RepositorioUsuarios } from './portas/repositorio-usuarios';
import { ServicoSessao } from './servico-sessao';
import { ServicoTokens } from './servico-tokens';

const repositorioUsuarios: { buscarPorId: jest.Mock } = {
  buscarPorId: jest.fn(),
};
const repositorioSessoes: {
  buscarPorHash: jest.Mock;
  atualizarRefreshToken: jest.Mock;
  revogarPorHash: jest.Mock;
} = {
  buscarPorHash: jest.fn(),
  atualizarRefreshToken: jest.fn(),
  revogarPorHash: jest.fn(),
};
const servicoTokens = new ServicoTokens(
  new ConfigService<VariaveisAmbiente, true>({
    AUTH_TOKEN_SEGREDO: 'segredo-de-teste-unitario',
  }),
);

const USUARIO = {
  id: 'id-do-usuario',
  nome: 'Ana Teste',
  email: 'ana@teste.com',
};

function sessaoValida(): {
  usuario_id: string;
  refresh_token_hash: string;
  expira_em: Date;
  revogado_em: Date | null;
} {
  return {
    usuario_id: USUARIO.id,
    refresh_token_hash: 'hash-atual',
    expira_em: new Date(Date.now() + 60 * 60 * 1000),
    revogado_em: null,
  };
}

function criarServico(): ServicoSessao {
  return new ServicoSessao(
    repositorioUsuarios as unknown as RepositorioUsuarios,
    repositorioSessoes,
    servicoTokens,
  );
}

describe('ServicoSessao', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('usuarioAtual (me)', () => {
    it('retorna o usuário a partir de um access token válido', async () => {
      repositorioUsuarios.buscarPorId.mockResolvedValue({ ...USUARIO });
      const token = servicoTokens.gerarAccessToken(USUARIO.id);

      const usuario = await criarServico().usuarioAtual(token);

      expect(usuario).toEqual(USUARIO);
    });

    it('rejeita sem access token com NAO_AUTENTICADO', async () => {
      const promessa = criarServico().usuarioAtual(undefined);
      await expect(promessa).rejects.toMatchObject({
        codigo: 'NAO_AUTENTICADO',
      });
      expect(repositorioUsuarios.buscarPorId).not.toHaveBeenCalled();
    });

    it('rejeita com access token inválido', async () => {
      const promessa = criarServico().usuarioAtual('token-invalido');
      await expect(promessa).rejects.toMatchObject({
        codigo: 'NAO_AUTENTICADO',
      });
    });
  });

  describe('renovar (refresh)', () => {
    it('troca o refresh token mantendo a expiração original', async () => {
      repositorioSessoes.buscarPorHash.mockImplementation((hash: string) =>
        hash === servicoTokens.hashRefreshToken('refresh-valido')
          ? sessaoValida()
          : null,
      );
      repositorioSessoes.atualizarRefreshToken.mockResolvedValue(1);
      repositorioUsuarios.buscarPorId.mockResolvedValue({ ...USUARIO });

      const resultado = await criarServico().renovar('refresh-valido');

      const [hashAntigo, hashNovo] = (
        repositorioSessoes.atualizarRefreshToken.mock.calls as unknown as [
          string,
          string,
        ][]
      )[0];
      expect(hashAntigo).toBe(servicoTokens.hashRefreshToken('refresh-valido'));
      expect(hashNovo).toMatch(/^[0-9a-f]{64}$/);
      expect(resultado.refreshToken).not.toBe('refresh-valido');
      expect(resultado.restanteRefreshMs).toBeGreaterThan(0);
    });

    it('rejeita quando a rotação atômica não atualiza exatamente uma sessão', async () => {
      repositorioSessoes.buscarPorHash.mockResolvedValue(sessaoValida());
      repositorioUsuarios.buscarPorId.mockResolvedValue({ ...USUARIO });
      repositorioSessoes.atualizarRefreshToken.mockResolvedValue(0);

      const promessa = criarServico().renovar('refresh-valido');

      await expect(promessa).rejects.toMatchObject({
        codigo: 'SESSAO_EXPIRADA',
      });
    });

    it('rejeita refresh token desconhecido com SESSAO_EXPIRADA', async () => {
      repositorioSessoes.buscarPorHash.mockResolvedValue(null);
      const promessa = criarServico().renovar('refresh-desconhecido');
      await expect(promessa).rejects.toMatchObject({
        codigo: 'SESSAO_EXPIRADA',
      });
      expect(repositorioSessoes.atualizarRefreshToken).not.toHaveBeenCalled();
    });

    it('rejeita sessão revogada com SESSAO_EXPIRADA', async () => {
      const sessao = sessaoValida();
      sessao.revogado_em = new Date();
      repositorioSessoes.buscarPorHash.mockResolvedValue(sessao);
      const promessa = criarServico().renovar('refresh-valido');
      await expect(promessa).rejects.toMatchObject({
        codigo: 'SESSAO_EXPIRADA',
      });
    });

    it('rejeita sessão expirada com SESSAO_EXPIRADA', async () => {
      const sessao = sessaoValida();
      sessao.expira_em = new Date(Date.now() - 1000);
      repositorioSessoes.buscarPorHash.mockResolvedValue(sessao);
      const promessa = criarServico().renovar('refresh-valido');
      await expect(promessa).rejects.toMatchObject({
        codigo: 'SESSAO_EXPIRADA',
      });
    });

    it('rejeita sem refresh token com SESSAO_EXPIRADA', async () => {
      const promessa = criarServico().renovar(undefined);
      await expect(promessa).rejects.toMatchObject({
        codigo: 'SESSAO_EXPIRADA',
      });
    });
  });

  describe('encerrar (logout)', () => {
    it('revoga a sessão pelo hash do refresh token', async () => {
      await criarServico().encerrar('refresh-valido');
      expect(repositorioSessoes.revogarPorHash).toHaveBeenCalledWith(
        servicoTokens.hashRefreshToken('refresh-valido'),
      );
    });

    it('é idempotente sem refresh token', async () => {
      await criarServico().encerrar(undefined);
      expect(repositorioSessoes.revogarPorHash).not.toHaveBeenCalled();
    });
  });
});
