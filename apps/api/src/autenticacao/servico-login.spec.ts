import { ConfigService } from '@nestjs/config';
import { hash } from 'bcryptjs';
import type { VariaveisAmbiente } from '../configuracao/variaveis-ambiente';
import type { RepositorioCadastro } from './portas/repositorio-cadastro';
import type { DadosNovaSessao } from './portas/repositorio-cadastro';
import type { RepositorioUsuarios } from './portas/repositorio-usuarios';
import type { LoginDto } from './dto/login.dto';
import { ServicoLogin } from './servico-login';
import { ServicoTokens } from './servico-tokens';

const repositorioUsuarios: { buscarPorEmail: jest.Mock } = {
  buscarPorEmail: jest.fn(),
};
const repositorioCadastro: { criarSessaoParaUsuario: jest.Mock } = {
  criarSessaoParaUsuario: jest.fn(),
};
const servicoTokens = new ServicoTokens(
  new ConfigService<VariaveisAmbiente, true>({
    AUTH_TOKEN_SEGREDO: 'segredo-de-teste-unitario',
  }),
);

const SENHA = 'senha123';
const USUARIO = {
  id: 'id-do-usuario',
  nome: 'Ana Teste',
  email: 'ana@teste.com',
  senha_hash: '',
};

function criarDto(sobreposicoes: Partial<LoginDto> = {}): LoginDto {
  return { email: USUARIO.email, senha: SENHA, ...sobreposicoes };
}

function criarServico(): ServicoLogin {
  return new ServicoLogin(
    repositorioUsuarios as unknown as RepositorioUsuarios,
    repositorioCadastro as unknown as RepositorioCadastro,
    servicoTokens,
  );
}

describe('ServicoLogin', () => {
  beforeAll(async () => {
    USUARIO.senha_hash = await hash(SENHA, 4);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('entra com credenciais válidas e cria sessão de 7 dias', async () => {
    repositorioUsuarios.buscarPorEmail.mockResolvedValue({ ...USUARIO });

    const resultado = await criarServico().entrar(criarDto());

    const dadosSessao = (
      repositorioCadastro.criarSessaoParaUsuario.mock.calls as unknown as [
        DadosNovaSessao[],
      ][]
    )[0][0];
    expect(dadosSessao.usuario_id).toBe(USUARIO.id);
    expect(dadosSessao.refresh_token_hash).toMatch(/^[0-9a-f]{64}$/);
    const seteDiasMs = 7 * 24 * 60 * 60 * 1000;
    const expiraEm = dadosSessao.expira_em as Date;
    expect(expiraEm.getTime() - Date.now()).toBeGreaterThan(
      seteDiasMs - 2 * 60 * 1000,
    );
    expect(resultado.usuario).toEqual({
      id: USUARIO.id,
      nome: USUARIO.nome,
      email: USUARIO.email,
    });
    expect(resultado.refreshToken).not.toBe(dadosSessao.refresh_token_hash);
  });

  it('rejeita senha errada com mensagem genérica', async () => {
    repositorioUsuarios.buscarPorEmail.mockResolvedValue({ ...USUARIO });

    const promessa = criarServico().entrar(criarDto({ senha: 'outra-senha' }));

    await expect(promessa).rejects.toMatchObject({
      codigo: 'CREDENCIAIS_INVALIDAS',
    });
    await expect(promessa).rejects.toHaveProperty('status', 401);
    expect(repositorioCadastro.criarSessaoParaUsuario).not.toHaveBeenCalled();
  });

  it('rejeita e-mail inexistente com a mesma mensagem genérica', async () => {
    repositorioUsuarios.buscarPorEmail.mockResolvedValue(null);

    const promessa = criarServico().entrar(criarDto());

    await expect(promessa).rejects.toMatchObject({
      codigo: 'CREDENCIAIS_INVALIDAS',
    });
    expect(repositorioCadastro.criarSessaoParaUsuario).not.toHaveBeenCalled();
  });
});
