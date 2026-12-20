import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { SessaoModel } from '../sessoes/sessao.model';
import { UsuarioModel } from '../usuarios/usuario.model';
import { RepositorioSessoesSequelize } from './adaptadores/repositorio-sessoes.sequelize';
import { RepositorioUsuariosSequelize } from './adaptadores/repositorio-usuarios.sequelize';
import { AutenticacaoController } from './autenticacao.controller';
import { REPOSITORIO_SESSOES } from './portas/repositorio-sessoes';
import { REPOSITORIO_USUARIOS } from './portas/repositorio-usuarios';
import { ServicoCadastro } from './servico-cadastro';
import { ServicoTokens } from './servico-tokens';

@Module({
  imports: [SequelizeModule.forFeature([UsuarioModel, SessaoModel])],
  controllers: [AutenticacaoController],
  providers: [
    ServicoTokens,
    ServicoCadastro,
    { provide: REPOSITORIO_USUARIOS, useClass: RepositorioUsuariosSequelize },
    { provide: REPOSITORIO_SESSOES, useClass: RepositorioSessoesSequelize },
  ],
})
export class AutenticacaoModule {}
