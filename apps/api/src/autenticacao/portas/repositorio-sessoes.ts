import { criarTokenDI } from '../../compartilhado/di/tokens';
import type { SessaoModel } from '../../sessoes/sessao.model';

export interface DadosNovaSessao {
  readonly usuario_id: string;
  readonly refresh_token_hash: string;
  readonly expira_em: Date;
}

export interface RepositorioSessoes {
  criar(dados: DadosNovaSessao): Promise<SessaoModel>;
}

export const REPOSITORIO_SESSOES =
  criarTokenDI<RepositorioSessoes>('RepositorioSessoes');
