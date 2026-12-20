import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { ThrottlerModule } from '@nestjs/throttler';
import { SessaoModel } from '../sessoes/sessao.model';
import { UsuarioModel } from '../usuarios/usuario.model';
import type { VariaveisAmbiente } from '../configuracao/variaveis-ambiente';
import { RepositorioCadastroSequelize } from './adaptadores/repositorio-cadastro.sequelize';
import { RepositorioSessoesSequelize } from './adaptadores/repositorio-sessoes.sequelize';
import { RepositorioUsuariosSequelize } from './adaptadores/repositorio-usuarios.sequelize';
import { AutenticacaoController } from './autenticacao.controller';
import { REPOSITORIO_CADASTRO } from './portas/repositorio-cadastro';
import { REPOSITORIO_SESSOES } from './portas/repositorio-sessoes';
import { REPOSITORIO_USUARIOS } from './portas/repositorio-usuarios';
import { ServicoCadastro } from './servico-cadastro';
import { ServicoCookies } from './servico-cookies';
import { ServicoLogin } from './servico-login';
import { ServicoSessao } from './servico-sessao';
import { ServicoTokens } from './servico-tokens';

@Module({
  imports: [
    SequelizeModule.forFeature([UsuarioModel, SessaoModel]),
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService<VariaveisAmbiente, true>) => ({
        throttlers: [
          {
            name: 'login',
            ttl: config.get('JANELA_TENTATIVAS_LOGIN_MS', { infer: true }),
            limit: config.get('LIMITE_TENTATIVAS_LOGIN', { infer: true }),
          },
        ],
      }),
    }),
  ],
  controllers: [AutenticacaoController],
  providers: [
    ServicoTokens,
    ServicoCadastro,
    ServicoLogin,
    ServicoSessao,
    ServicoCookies,
    { provide: REPOSITORIO_CADASTRO, useClass: RepositorioCadastroSequelize },
    { provide: REPOSITORIO_USUARIOS, useClass: RepositorioUsuariosSequelize },
    { provide: REPOSITORIO_SESSOES, useClass: RepositorioSessoesSequelize },
  ],
})
export class AutenticacaoModule {}
