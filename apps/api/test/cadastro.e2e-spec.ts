import { createHash } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { compare } from 'bcryptjs';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import {
  PREFIXO_API,
  ROTAS_API,
} from '../src/compartilhado/constantes/constantes-api';
import { configurarAplicacao } from '../src/configuracao/configurar-aplicacao';
import { ServicoTokens } from '../src/autenticacao/servico-tokens';
import { SessaoModel } from '../src/sessoes/sessao.model';
import { UsuarioModel } from '../src/usuarios/usuario.model';

interface CorpoCadastro {
  usuario: { id: string; nome: string; email: string };
}

interface CorpoErroValidacao {
  statusCode: number;
  code: string;
  message: string;
  campos?: Record<string, string[]>;
}

const SETE_DIAS_MS = 7 * 24 * 60 * 60 * 1000;

function rotaCadastro(): string {
  return `/${PREFIXO_API}/${ROTAS_API.AUTENTICACAO}/cadastro`;
}

function emailAleatorio(): string {
  return `ana.${crypto.randomUUID()}@exemplo.com`;
}

function valorCookie(cookie: string | undefined): string {
  expect(cookie).toBeDefined();
  return (cookie ?? '').split(';')[0].split('=').slice(1).join('=');
}

describe('Cadastro (e2e)', () => {
  let app: INestApplication<App>;
  let appComFalha: INestApplication<App> | undefined;
  const idsUsuariosDaSuite: string[] = [];

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    configurarAplicacao(app);
    await app.init();
  });

  afterAll(async () => {
    if (idsUsuariosDaSuite.length > 0) {
      await SessaoModel.unscoped().destroy({
        where: { usuario_id: idsUsuariosDaSuite },
      });
      await UsuarioModel.destroy({ where: { id: idsUsuariosDaSuite } });
    }
    if (appComFalha !== undefined) {
      await appComFalha.close();
    }
    await app.close();
  });

  it('cadastra usuário válido e retorna autenticado com cookies de sessão', async () => {
    const email = emailAleatorio();
    const resposta = await request(app.getHttpServer())
      .post(rotaCadastro())
      .send({ nome: 'Ana Teste', email, senha: 'senha123' })
      .expect(201);

    const corpo = resposta.body as CorpoCadastro;
    expect(corpo.usuario.id).toMatch(/^[0-9a-f-]{36}$/i);
    expect(corpo.usuario.nome).toBe('Ana Teste');
    expect(corpo.usuario.email).toBe(email);
    idsUsuariosDaSuite.push(corpo.usuario.id);

    const cookies = (resposta.headers['set-cookie'] ?? []) as string[];
    const cookieAccess = cookies.find((c) => c.startsWith('access_token='));
    const cookieRefresh = cookies.find((c) => c.startsWith('refresh_token='));
    expect(cookieAccess).toContain('HttpOnly');
    expect(cookieAccess).toContain('SameSite=Lax');
    expect(cookieRefresh).toContain('HttpOnly');
    expect(cookieRefresh).toContain(
      `Path=/${PREFIXO_API}/${ROTAS_API.AUTENTICACAO}`,
    );

    const usuario = await UsuarioModel.findByPk(corpo.usuario.id);
    expect(usuario?.senha_hash).not.toBe('senha123');
    await expect(compare('senha123', usuario?.senha_hash ?? '')).resolves.toBe(
      true,
    );

    const sessoes = await SessaoModel.unscoped().findAll({
      where: { usuario_id: corpo.usuario.id },
    });
    expect(sessoes).toHaveLength(1);
    expect(sessoes[0].revogado_em).toBeNull();
    expect(sessoes[0].refresh_token_hash).toBe(
      createHash('sha256').update(valorCookie(cookieRefresh)).digest('hex'),
    );
    const restanteMs = sessoes[0].expira_em.getTime() - Date.now();
    expect(restanteMs).toBeGreaterThan(SETE_DIAS_MS - 2 * 60 * 1000);
    expect(restanteMs).toBeLessThan(SETE_DIAS_MS + 2 * 60 * 1000);
  });

  it('normaliza o e-mail com trim e minúsculas', async () => {
    const base = `ana.${crypto.randomUUID()}`;
    const resposta = await request(app.getHttpServer())
      .post(rotaCadastro())
      .send({
        nome: 'Ana Teste',
        email: `  ${base}@Teste.COM `,
        senha: 'senha123',
      })
      .expect(201);

    const corpo = resposta.body as CorpoCadastro;
    expect(corpo.usuario.email).toBe(`${base}@teste.com`);
    idsUsuariosDaSuite.push(corpo.usuario.id);
  });

  it('rejeita e-mail duplicado sem diferenciar maiúsculas com 409 EMAIL_EM_USO', async () => {
    const email = emailAleatorio();
    const primeira = await request(app.getHttpServer())
      .post(rotaCadastro())
      .send({ nome: 'Ana Teste', email, senha: 'senha123' })
      .expect(201);
    idsUsuariosDaSuite.push((primeira.body as CorpoCadastro).usuario.id);

    const resposta = await request(app.getHttpServer())
      .post(rotaCadastro())
      .send({
        nome: 'Outra Ana',
        email: email.toUpperCase(),
        senha: 'senha123',
      })
      .expect(409);

    expect(resposta.body).toEqual({
      statusCode: 409,
      code: 'EMAIL_EM_USO',
      message: 'Este e-mail já está em uso',
    });
  });

  it('rejeita campos ausentes com 400 e erro por campo', async () => {
    const resposta = await request(app.getHttpServer())
      .post(rotaCadastro())
      .send({})
      .expect(400);

    const corpo = resposta.body as CorpoErroValidacao;
    expect(corpo.code).toBe('ERRO_VALIDACAO');
    expect(Object.keys(corpo.campos ?? {}).sort()).toEqual([
      'email',
      'nome',
      'senha',
    ]);
    expect(corpo.campos?.nome).toEqual(['Informe o nome']);
  });

  it('rejeita nome omitido com a mensagem obrigatória exata', async () => {
    const resposta = await request(app.getHttpServer())
      .post(rotaCadastro())
      .send({ email: emailAleatorio(), senha: 'senha123' })
      .expect(400);

    const corpo = resposta.body as CorpoErroValidacao;
    expect(corpo.campos?.nome).toEqual(['Informe o nome']);
  });

  it('rejeita nome vazio com a mensagem obrigatória exata', async () => {
    const resposta = await request(app.getHttpServer())
      .post(rotaCadastro())
      .send({ nome: '   ', email: emailAleatorio(), senha: 'senha123' })
      .expect(400);

    const corpo = resposta.body as CorpoErroValidacao;
    expect(corpo.campos?.nome).toEqual(['Informe o nome']);
  });

  it('rejeita senha curta com a regra no campo senha', async () => {
    const resposta = await request(app.getHttpServer())
      .post(rotaCadastro())
      .send({ nome: 'Ana Teste', email: emailAleatorio(), senha: '123' })
      .expect(400);

    const corpo = resposta.body as CorpoErroValidacao;
    expect(corpo.campos?.senha).toContain(
      'A senha deve ter no mínimo 6 caracteres',
    );
  });

  it('rejeita e-mail com formato inválido', async () => {
    const resposta = await request(app.getHttpServer())
      .post(rotaCadastro())
      .send({ nome: 'Ana Teste', email: 'nao-e-um-email', senha: 'senha123' })
      .expect(400);

    const corpo = resposta.body as CorpoErroValidacao;
    expect(corpo.campos?.email).toContain('Informe um e-mail válido');
  });

  it('rejeita nome acima do tamanho máximo com 400', async () => {
    const resposta = await request(app.getHttpServer())
      .post(rotaCadastro())
      .send({
        nome: 'a'.repeat(121),
        email: emailAleatorio(),
        senha: 'senha123',
      })
      .expect(400);

    const corpo = resposta.body as CorpoErroValidacao;
    expect(corpo.campos?.nome).toContain(
      'O nome deve ter no máximo 120 caracteres',
    );
  });

  it('rejeita propriedade extra com mensagem em PT-BR', async () => {
    const resposta = await request(app.getHttpServer())
      .post(rotaCadastro())
      .send({
        nome: 'Ana Teste',
        email: emailAleatorio(),
        senha: 'senha123',
        campoExtra: 'qualquer coisa',
      })
      .expect(400);

    const corpo = resposta.body as CorpoErroValidacao;
    expect(corpo.campos?.campoExtra).toContain('Campo não permitido');
  });

  describe('quando a criação da sessão falha', () => {
    const hashFixo = `hash-fixo-${crypto.randomUUID()}`;

    beforeAll(async () => {
      const moduleRef = await Test.createTestingModule({
        imports: [AppModule],
      })
        .overrideProvider(ServicoTokens)
        .useValue({
          gerarAccessToken: () => 'access-token-de-teste',
          gerarRefreshToken: () => ({
            token: 'refresh-token-de-teste',
            hash: hashFixo,
            expiraEm: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          }),
        })
        .compile();
      appComFalha = moduleRef.createNestApplication();
      configurarAplicacao(appComFalha);
      await appComFalha.init();
    });

    it('não deixa usuário parcial quando a sessão não pode ser criada', async () => {
      const emailPrimeiro = emailAleatorio();
      const respostaPrimeiro = await request(appComFalha.getHttpServer())
        .post(rotaCadastro())
        .send({
          nome: 'Primeiro Usuário',
          email: emailPrimeiro,
          senha: 'senha123',
        })
        .expect(201);
      idsUsuariosDaSuite.push(
        (respostaPrimeiro.body as CorpoCadastro).usuario.id,
      );

      const emailSegundo = emailAleatorio();
      await request(appComFalha.getHttpServer())
        .post(rotaCadastro())
        .send({
          nome: 'Segundo Usuário',
          email: emailSegundo,
          senha: 'senha123',
        })
        .expect(500);

      const usuarioParcial = await UsuarioModel.findOne({
        where: { email: emailSegundo },
      });
      expect(usuarioParcial).toBeNull();

      const sessoes = await SessaoModel.unscoped().findAll({
        where: { refresh_token_hash: hashFixo },
      });
      expect(sessoes).toHaveLength(1);
      expect(sessoes[0].usuario_id).toBe(
        (respostaPrimeiro.body as CorpoCadastro).usuario.id,
      );
    });
  });
});
