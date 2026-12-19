import { ConfigModule, ConfigService } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import type { VariaveisAmbiente } from '../configuracao/variaveis-ambiente';

export const BancoModule = SequelizeModule.forRootAsync({
  imports: [ConfigModule],
  inject: [ConfigService],
  useFactory: (config: ConfigService<VariaveisAmbiente, true>) => ({
    dialect: 'postgres' as const,
    host: config.get('DB_HOST', { infer: true }),
    port: config.get('DB_PORT', { infer: true }),
    username: config.get('DB_USER', { infer: true }),
    password: config.get('DB_PASSWORD', { infer: true }),
    database: config.get('DB_NAME', { infer: true }),
    synchronize: false,
    logging: false,
    retryAttempts: 5,
    retryDelay: 3000,
  }),
});
