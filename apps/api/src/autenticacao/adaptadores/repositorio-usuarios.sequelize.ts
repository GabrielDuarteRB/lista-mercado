import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { UsuarioModel } from '../../usuarios/usuario.model';
import type { RepositorioUsuarios } from '../portas/repositorio-usuarios';

@Injectable()
export class RepositorioUsuariosSequelize implements RepositorioUsuarios {
  constructor(
    @InjectModel(UsuarioModel)
    private readonly modelo: typeof UsuarioModel,
  ) {}

  buscarPorEmail(email: string): Promise<UsuarioModel | null> {
    return this.modelo.findOne({ where: { email } });
  }

  buscarPorId(id: string): Promise<UsuarioModel | null> {
    return this.modelo.findByPk(id);
  }
}
