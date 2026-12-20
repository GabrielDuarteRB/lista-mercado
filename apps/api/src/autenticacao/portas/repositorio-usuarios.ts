import { criarTokenDI } from '../../compartilhado/di/tokens';
import type { UsuarioModel } from '../../usuarios/usuario.model';

export interface RepositorioUsuarios {
  buscarPorEmail(email: string): Promise<UsuarioModel | null>;
  buscarPorId(id: string): Promise<UsuarioModel | null>;
}

export const REPOSITORIO_USUARIOS = criarTokenDI<RepositorioUsuarios>(
  'RepositorioUsuarios',
);
