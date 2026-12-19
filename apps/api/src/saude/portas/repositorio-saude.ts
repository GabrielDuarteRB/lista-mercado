import { criarTokenDI } from '../../compartilhado/di/tokens';

export interface RepositorioSaude {
  medirLatenciaBanco(): Promise<number>;
}

export const REPOSITORIO_SAUDE =
  criarTokenDI<RepositorioSaude>('RepositorioSaude');
