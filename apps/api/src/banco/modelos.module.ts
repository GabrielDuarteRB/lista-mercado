import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { SessaoModel } from '../sessoes/sessao.model';
import { UsuarioModel } from '../usuarios/usuario.model';

@Module({
  imports: [SequelizeModule.forFeature([UsuarioModel, SessaoModel])],
})
export class ModelosModule {}
