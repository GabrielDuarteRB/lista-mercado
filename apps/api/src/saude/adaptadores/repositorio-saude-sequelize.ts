import { Injectable } from '@nestjs/common';
import { Sequelize } from 'sequelize-typescript';
import type { RepositorioSaude } from '../portas/repositorio-saude';

@Injectable()
export class RepositorioSaudeSequelize implements RepositorioSaude {
  constructor(private readonly sequelize: Sequelize) {}

  async medirLatenciaBanco(): Promise<number> {
    const inicio = performance.now();
    await this.sequelize.authenticate();
    return Math.round(performance.now() - inicio);
  }
}
