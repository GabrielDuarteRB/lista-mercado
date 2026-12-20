import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { SessaoModel } from '../sessoes/sessao.model';
import { UsuarioModel } from '../usuarios/usuario.model';
import { RepositorioCadastroSequelize } from './adaptadores/repositorio-cadastro.sequelize';
import { AutenticacaoController } from './autenticacao.controller';
import { REPOSITORIO_CADASTRO } from './portas/repositorio-cadastro';
import { ServicoCadastro } from './servico-cadastro';
import { ServicoTokens } from './servico-tokens';

@Module({
  imports: [SequelizeModule.forFeature([UsuarioModel, SessaoModel])],
  controllers: [AutenticacaoController],
  providers: [
    ServicoTokens,
    ServicoCadastro,
    { provide: REPOSITORIO_CADASTRO, useClass: RepositorioCadastroSequelize },
  ],
})
export class AutenticacaoModule {}
