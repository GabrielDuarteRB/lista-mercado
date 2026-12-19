import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configurarAplicacao } from './configuracao/configurar-aplicacao';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const configuracao = configurarAplicacao(app);
  app.enableShutdownHooks();
  await app.listen(configuracao.port);
  Logger.log(`API ouvindo na porta ${configuracao.port}`, 'Bootstrap');
}

void bootstrap();
