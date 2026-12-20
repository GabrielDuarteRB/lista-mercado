import { criarTokenDI } from '../../compartilhado/di/tokens';
import type { SessaoModel } from '../../sessoes/sessao.model';

export interface RepositorioSessoes {
  buscarPorHash(hash: string): Promise<SessaoModel | null>;
  atualizarRefreshToken(hashAtual: string, hashNovo: string): Promise<number>;
  revogarPorHash(hash: string): Promise<void>;
}

export const REPOSITORIO_SESSOES =
  criarTokenDI<RepositorioSessoes>('RepositorioSessoes');
