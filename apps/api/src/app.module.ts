import { resolve } from 'node:path';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
import { ModelosModule } from './banco/modelos.module';
import { BancoModule } from './banco/modulo-banco';
import { FiltroExcecoesGlobal } from './compartilhado/erros/filtro-excecoes-global';
import { PROVEDOR_CONFIGURACAO_APP } from './configuracao/configuracao-app';
import { validarVariaveisAmbiente } from './configuracao/variaveis-ambiente';
import { SaudeModule } from './saude/saude.module';

const CAMINHOS_ENV = [
  resolve(process.cwd(), '../../.env'),
  resolve(process.cwd(), '.env'),
];

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: CAMINHOS_ENV,
      validate: validarVariaveisAmbiente,
    }),
    BancoModule,
    ModelosModule,
    SaudeModule,
  ],
  providers: [
    PROVEDOR_CONFIGURACAO_APP,
    { provide: APP_FILTER, useClass: FiltroExcecoesGlobal },
  ],
})
export class AppModule {}
