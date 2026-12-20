import { criarTokenDI } from '../../compartilhado/di/tokens';
import type { UsuarioModel } from '../../usuarios/usuario.model';

export interface DadosNovoUsuario {
  readonly nome: string;
  readonly email: string;
  readonly senha_hash: string;
}

export interface RepositorioUsuarios {
  criar(dados: DadosNovoUsuario): Promise<UsuarioModel>;
}

export const REPOSITORIO_USUARIOS = criarTokenDI<RepositorioUsuarios>(
  'RepositorioUsuarios',
);
