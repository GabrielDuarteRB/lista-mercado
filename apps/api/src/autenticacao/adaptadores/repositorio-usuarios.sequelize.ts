import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { UsuarioModel } from '../../usuarios/usuario.model';
import type {
  DadosNovoUsuario,
  RepositorioUsuarios,
} from '../portas/repositorio-usuarios';

@Injectable()
export class RepositorioUsuariosSequelize implements RepositorioUsuarios {
  constructor(
    @InjectModel(UsuarioModel)
    private readonly modelo: typeof UsuarioModel,
  ) {}

  criar(dados: DadosNovoUsuario): Promise<UsuarioModel> {
    return this.modelo.create({ ...dados });
  }
}
