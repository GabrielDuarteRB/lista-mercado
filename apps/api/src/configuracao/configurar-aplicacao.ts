import { INestApplication, ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import {
  PREFIXO_API,
  ROTAS_API,
} from '../compartilhado/constantes/constantes-api';
import { fabricaErrosValidacao } from '../compartilhado/validacao/fabrica-erros-validacao';
import { CONFIGURACAO_APP } from './configuracao-app';
import type { ConfiguracaoApp } from './configuracao-app';

export function configurarAplicacao(app: INestApplication): ConfiguracaoApp {
  const configuracao = app.get<ConfiguracaoApp>(CONFIGURACAO_APP, {
    strict: false,
  });
  app.use(cookieParser());
  app.setGlobalPrefix(PREFIXO_API, { exclude: [ROTAS_API.SAUDE] });
  app.enableCors({ origin: [...configuracao.corsOrigins], credentials: true });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: fabricaErrosValidacao,
    }),
  );
  return configuracao;
}
