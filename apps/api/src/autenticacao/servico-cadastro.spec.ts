import { ConfigService } from '@nestjs/config';
import { compare } from 'bcryptjs';
import { UniqueConstraintError } from 'sequelize';
import type { VariaveisAmbiente } from '../configuracao/variaveis-ambiente';
import type { DadosNovaSessao } from './portas/repositorio-sessoes';
import type { DadosNovoUsuario } from './portas/repositorio-usuarios';
import type { CadastroDto } from './dto/cadastro.dto';
import { ServicoCadastro } from './servico-cadastro';
import { ServicoTokens } from './servico-tokens';

const repositorioUsuarios: { criar: jest.Mock } = { criar: jest.fn() };
const repositorioSessoes: { criar: jest.Mock } = { criar: jest.fn() };
const servicoTokens = new ServicoTokens(
  new ConfigService<VariaveisAmbiente, true>({
    AUTH_TOKEN_SEGREDO: 'segredo-de-teste-unitario',
  }),
);

function criarDto(): CadastroDto {
  return {
    nome: 'Ana Teste',
    email: `ana.${crypto.randomUUID()}@exemplo.com`,
    senha: 'senha123',
  };
}

function criarServico(): ServicoCadastro {
  return new ServicoCadastro(
    repositorioUsuarios,
    repositorioSessoes,
    servicoTokens,
  );
}

describe('ServicoCadastro', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('cria usuário com hash bcrypt da senha e sessão com validade de 7 dias', async () => {
    const dto = criarDto();
    repositorioUsuarios.criar.mockResolvedValue({
      id: 'id-gerado',
      nome: dto.nome,
      email: dto.email,
      senha_hash: 'hash-irrelevante-para-a-resposta',
    });

    const resultado = await criarServico().cadastrar(dto);

    const dadosUsuario = (
      repositorioUsuarios.criar.mock.calls as unknown as [DadosNovoUsuario][]
    )[0][0];
    expect(dadosUsuario.email).toBe(dto.email);
    expect(dadosUsuario.senha_hash).not.toBe(dto.senha);
    await expect(compare(dto.senha, dadosUsuario.senha_hash)).resolves.toBe(
      true,
    );

    const dadosSessao = (
      repositorioSessoes.criar.mock.calls as unknown as [DadosNovaSessao][]
    )[0][0];
    expect(dadosSessao.usuario_id).toBe('id-gerado');
    expect(dadosSessao.refresh_token_hash).toMatch(/^[0-9a-f]{64}$/);
    const seteDiasMs = 7 * 24 * 60 * 60 * 1000;
    expect(dadosSessao.expira_em.getTime() - Date.now()).toBeGreaterThan(
      seteDiasMs - 2 * 60 * 1000,
    );

    expect(resultado.usuario).toEqual({
      id: 'id-gerado',
      nome: dto.nome,
      email: dto.email,
    });
    expect(resultado.refreshToken).not.toBe(dadosSessao.refresh_token_hash);
  });

  it('mapeia e-mail duplicado para EMAIL_EM_USO com status 409', async () => {
    repositorioUsuarios.criar.mockRejectedValue(
      new UniqueConstraintError({ errors: [] }),
    );

    const promessa = criarServico().cadastrar(criarDto());

    await expect(promessa).rejects.toMatchObject({
      codigo: 'EMAIL_EM_USO',
    });
    await expect(promessa).rejects.toHaveProperty('status', 409);
    expect(repositorioSessoes.criar).not.toHaveBeenCalled();
  });
});
