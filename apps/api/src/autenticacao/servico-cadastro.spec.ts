import { ConfigService } from '@nestjs/config';
import { compare } from 'bcryptjs';
import { UniqueConstraintError } from 'sequelize';
import type { VariaveisAmbiente } from '../configuracao/variaveis-ambiente';
import type { CadastroDto } from './dto/cadastro.dto';
import type {
  DadosNovoUsuario,
  DadosSessaoCadastro,
} from './portas/repositorio-cadastro';
import { ServicoCadastro } from './servico-cadastro';
import { ServicoTokens } from './servico-tokens';

const repositorioCadastro: { criarContaComSessao: jest.Mock } = {
  criarContaComSessao: jest.fn(),
};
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
  return new ServicoCadastro(repositorioCadastro, servicoTokens);
}

describe('ServicoCadastro', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('cria conta com hash bcrypt da senha e sessão com validade de 7 dias', async () => {
    const dto = criarDto();
    repositorioCadastro.criarContaComSessao.mockResolvedValue({
      usuario: {
        id: 'id-gerado',
        nome: dto.nome,
        email: dto.email,
        senha_hash: 'hash-irrelevante-para-a-resposta',
      },
      sessao: {},
    });

    const resultado = await criarServico().cadastrar(dto);

    const chamadas = repositorioCadastro.criarContaComSessao.mock
      .calls as unknown as [DadosNovoUsuario, DadosSessaoCadastro][];
    const [dadosUsuario, dadosSessao] = chamadas[0];
    expect(dadosUsuario.email).toBe(dto.email);
    expect(dadosUsuario.senha_hash).not.toBe(dto.senha);
    await expect(compare(dto.senha, dadosUsuario.senha_hash)).resolves.toBe(
      true,
    );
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

  it('mapeia violação do e-mail único para EMAIL_EM_USO com status 409', async () => {
    repositorioCadastro.criarContaComSessao.mockRejectedValue(
      new UniqueConstraintError({
        errors: [{ path: 'email' }] as never,
      }),
    );

    const promessa = criarServico().cadastrar(criarDto());

    await expect(promessa).rejects.toMatchObject({
      codigo: 'EMAIL_EM_USO',
    });
    await expect(promessa).rejects.toHaveProperty('status', 409);
  });

  it('não mapeia violação de outra coluna como e-mail em uso', async () => {
    const erroOriginal = new UniqueConstraintError({
      errors: [{ path: 'refresh_token_hash' }] as never,
    });
    repositorioCadastro.criarContaComSessao.mockRejectedValue(erroOriginal);

    await expect(criarServico().cadastrar(criarDto())).rejects.toBe(
      erroOriginal,
    );
  });
});
