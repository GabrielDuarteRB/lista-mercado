import { Global, Module } from '@nestjs/common';
import { PROVEDOR_CONFIGURACAO_APP } from './configuracao-app';

@Global()
@Module({
  providers: [PROVEDOR_CONFIGURACAO_APP],
  exports: [PROVEDOR_CONFIGURACAO_APP],
})
export class ConfiguracaoModule {}
