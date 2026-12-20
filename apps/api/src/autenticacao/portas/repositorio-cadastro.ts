import { criarTokenDI } from '../../compartilhado/di/tokens';
import type { SessaoModel } from '../../sessoes/sessao.model';
import type { UsuarioModel } from '../../usuarios/usuario.model';

export interface DadosNovoUsuario {
  readonly nome: string;
  readonly email: string;
  readonly senha_hash: string;
}

export interface DadosSessaoCadastro {
  readonly refresh_token_hash: string;
  readonly expira_em: Date;
}

export interface DadosNovaSessao {
  readonly usuario_id: string;
  readonly refresh_token_hash: string;
  readonly expira_em: Date;
}

export interface ContaCriada {
  readonly usuario: UsuarioModel;
  readonly sessao: SessaoModel;
}

export interface RepositorioCadastro {
  criarContaComSessao(
    usuario: DadosNovoUsuario,
    sessao: DadosSessaoCadastro,
  ): Promise<ContaCriada>;
  criarSessaoParaUsuario(dados: DadosNovaSessao): Promise<SessaoModel>;
}

export const REPOSITORIO_CADASTRO = criarTokenDI<RepositorioCadastro>(
  'RepositorioCadastro',
);
