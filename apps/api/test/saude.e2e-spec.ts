import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { Sequelize } from 'sequelize-typescript';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import {
  PREFIXO_API,
  ROTAS_API,
} from '../src/compartilhado/constantes/constantes-api';
import { configurarAplicacao } from '../src/configuracao/configurar-aplicacao';
import type { RespostaSaudeDto } from '../src/saude/dto/resposta-saude.dto';

interface CorpoErroHttp {
  statusCode: number;
  code: string;
  message: string;
}

describe('Saúde (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const modulo = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = modulo.createNestApplication();
    configurarAplicacao(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('a API conecta no banco de teste isolado (DB_NAME_TEST)', () => {
    const sequelize = app.get(Sequelize, { strict: false });
    const config = app.get(ConfigService, { strict: false });
    const bancoEsperado =
      config.get<string>('DB_NAME_TEST') ?? 'lista_mercado_test';
    expect(sequelize.getDatabaseName()).toBe(bancoEsperado);
  });

  it('GET /health responde 200 com o banco acessível', () =>
    request(app.getHttpServer())
      .get(`/${ROTAS_API.SAUDE}`)
      .expect(200)
      .expect('Content-Type', /json/)
      .expect((resposta) => {
        const corpo = resposta.body as RespostaSaudeDto;
        expect(corpo.status).toBe('ok');
        expect(corpo.banco).toBe('acessivel');
        expect(typeof corpo.latenciaMs).toBe('number');
      }));

  it('rota inexistente responde 404 no formato padrão de erro', () =>
    request(app.getHttpServer())
      .get(`/${PREFIXO_API}/rota-que-nao-existe`)
      .expect(404)
      .expect((resposta) => {
        const corpo = resposta.body as CorpoErroHttp;
        expect(corpo).toEqual({
          statusCode: 404,
          code: 'NAO_ENCONTRADO',
          message: 'Recurso não encontrado.',
        });
      }));
});
