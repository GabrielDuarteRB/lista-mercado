import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { SessaoModel } from '../../sessoes/sessao.model';
import type { RepositorioSessoes } from '../portas/repositorio-sessoes';

@Injectable()
export class RepositorioSessoesSequelize implements RepositorioSessoes {
  constructor(
    @InjectModel(SessaoModel)
    private readonly modelo: typeof SessaoModel,
  ) {}

  buscarPorHash(hash: string): Promise<SessaoModel | null> {
    return this.modelo
      .unscoped()
      .findOne({ where: { refresh_token_hash: hash } });
  }

  async atualizarRefreshToken(
    hashAtual: string,
    hashNovo: string,
  ): Promise<void> {
    await this.modelo
      .unscoped()
      .update(
        { refresh_token_hash: hashNovo },
        { where: { refresh_token_hash: hashAtual } },
      );
  }

  async revogarPorHash(hash: string): Promise<void> {
    await this.modelo
      .unscoped()
      .update(
        { revogado_em: new Date() },
        { where: { refresh_token_hash: hash, revogado_em: null } },
      );
  }
}
