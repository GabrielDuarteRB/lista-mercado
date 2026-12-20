import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { SessaoModel } from '../../sessoes/sessao.model';
import type {
  DadosNovaSessao,
  RepositorioSessoes,
} from '../portas/repositorio-sessoes';

@Injectable()
export class RepositorioSessoesSequelize implements RepositorioSessoes {
  constructor(
    @InjectModel(SessaoModel)
    private readonly modelo: typeof SessaoModel,
  ) {}

  criar(dados: DadosNovaSessao): Promise<SessaoModel> {
    return this.modelo.create({ ...dados });
  }
}
