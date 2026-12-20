import { ConfigModule, ConfigService } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { AMBIENTE_TESTE } from '../configuracao/variaveis-ambiente';
import type { VariaveisAmbiente } from '../configuracao/variaveis-ambiente';

export function selecionarNomeBanco(
  ambiente: VariaveisAmbiente['NODE_ENV'],
  nomeBancoPadrao: string | undefined,
  nomeBancoTeste: string,
): string {
  return ambiente === AMBIENTE_TESTE ? nomeBancoTeste : (nomeBancoPadrao ?? '');
}

export function fabricaOpcoesBanco(
  config: ConfigService<VariaveisAmbiente, true>,
) {
  return {
    dialect: 'postgres' as const,
    host: config.get('DB_HOST', { infer: true }),
    port: config.get('DB_PORT', { infer: true }),
    username: config.get('DB_USER', { infer: true }),
    password: config.get('DB_PASSWORD', { infer: true }),
    database: selecionarNomeBanco(
      config.get('NODE_ENV', { infer: true }),
      config.get('DB_NAME', { infer: true }),
      config.get('DB_NAME_TEST', { infer: true }),
    ),
    synchronize: false,
    autoLoadModels: true,
    logging: false,
    retryAttempts: 5,
    retryDelay: 3000,
  };
}

export const BancoModule = SequelizeModule.forRootAsync({
  imports: [ConfigModule],
  inject: [ConfigService],
  useFactory: fabricaOpcoesBanco,
});
