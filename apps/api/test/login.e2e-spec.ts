import { createHash, randomBytes } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import {
  PREFIXO_API,
  ROTAS_API,
} from '../src/compartilhado/constantes/constantes-api';
import { configurarAplicacao } from '../src/configuracao/configurar-aplicacao';
import { SessaoModel } from '../src/sessoes/sessao.model';
import { UsuarioModel } from '../src/usuarios/usuario.model';

interface CorpoSessao {
  usuario: { id: string; nome: string; email: string };
}

const SETE_DIAS_SEGUNDOS = 7 * 24 * 60 * 60;

function rota(caminho: string): string {
  return `/${PREFIXO_API}/${ROTAS_API.AUTENTICACAO}/${caminho}`;
}

function emailAleatorio(): string {
  return `ana.${crypto.randomUUID()}@exemplo.com`;
}

function valorCookie(cookies: string[], nome: string): string {
  const cookie = cookies.find((c) => c.startsWith(`${nome}=`));
  expect(cookie).toBeDefined();
  return (cookie ?? '').split(';')[0].split('=').slice(1).join('=');
}

function maxAgeCookie(cookies: string[], nome: string): number {
  const cookie = cookies.find((c) => c.startsWith(`${nome}=`));
  expect(cookie).toBeDefined();
  const campo = (cookie ?? '')
    .split(';')
    .map((parte) => parte.trim())
    .find((parte) => parte.toLowerCase().startsWith('max-age='));
  expect(campo).toBeDefined();
  return Number((campo ?? '').split('=')[1]);
}

function hashDe(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

async function criarSessaoNoBanco(
  usuarioId: string,
  expiraEm: Date,
): Promise<string> {
  const refresh = randomBytes(48).toString('base64url');
  await SessaoModel.create({
    usuario_id: usuarioId,
    refresh_token_hash: hashDe(refresh),
    expira_em: expiraEm,
  });
  return refresh;
}

describe('Login, sessão e logout (e2e)', () => {
  let app: INestApplication<App>;
  let appThrottle: INestApplication<App>;
  const idsUsuariosDaSuite: string[] = [];
  let sessaoCompartilhada: { access: string; refresh: string; email: string };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    configurarAplicacao(app);
    await app.init();

    const moduleThrottle = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    appThrottle = moduleThrottle.createNestApplication();
    configurarAplicacao(appThrottle);
    await appThrottle.init();
  });

  afterAll(async () => {
    if (idsUsuariosDaSuite.length > 0) {
      await SessaoModel.unscoped().destroy({
        where: { usuario_id: idsUsuariosDaSuite },
      });
      await UsuarioModel.destroy({ where: { id: idsUsuariosDaSuite } });
    }
    await appThrottle.close();
    await app.close();
  });

  async function criarUsuario(email = emailAleatorio()): Promise<string> {
    const resposta = await request(app.getHttpServer())
      .post(rota('cadastro'))
      .send({ nome: 'Ana Teste', email, senha: 'senha123' })
      .expect(201);
    const id = (resposta.body as CorpoSessao).usuario.id;
    idsUsuariosDaSuite.push(id);
    return id;
  }

  it('entra com credenciais válidas e devolve cookies de sessão', async () => {
    const email = emailAleatorio();
    await criarUsuario(email);
    const resposta = await request(app.getHttpServer())
      .post(rota('login'))
      .send({ email, senha: 'senha123' })
      .expect(200);

    const corpo = resposta.body as CorpoSessao;
    expect(corpo.usuario.email).toBe(email);

    const cookies = (resposta.headers['set-cookie'] ?? []) as string[];
    const cookieAccess = cookies.find((c) => c.startsWith('access_token='));
    const cookieRefresh = cookies.find((c) => c.startsWith('refresh_token='));
    expect(cookieAccess).toContain('HttpOnly');
    expect(cookieAccess).toContain('SameSite=Lax');
    expect(cookieRefresh).toContain('HttpOnly');
    expect(cookieRefresh).toContain(
      `Path=/${PREFIXO_API}/${ROTAS_API.AUTENTICACAO}`,
    );
    expect(resposta.headers['access-control-allow-credentials']).toBe('true');

    const refresh = valorCookie(cookies, 'refresh_token');
    const sessoes = await SessaoModel.unscoped().findAll({
      where: { refresh_token_hash: hashDe(refresh) },
    });
    expect(sessoes).toHaveLength(1);

    sessaoCompartilhada = {
      access: valorCookie(cookies, 'access_token'),
      refresh,
      email,
    };
  });

  it('rejeita senha errada com mensagem genérica', async () => {
    const email = emailAleatorio();
    await criarUsuario(email);
    const resposta = await request(app.getHttpServer())
      .post(rota('login'))
      .send({ email, senha: 'senha-errada' })
      .expect(401);
    expect(resposta.body).toEqual({
      statusCode: 401,
      code: 'CREDENCIAIS_INVALIDAS',
      message: 'E-mail ou senha inválidos',
    });
  });

  it('rejeita e-mail inexistente com a mesma mensagem genérica', async () => {
    const resposta = await request(app.getHttpServer())
      .post(rota('login'))
      .send({ email: emailAleatorio(), senha: 'senha123' })
      .expect(401);
    expect(resposta.body).toEqual({
      statusCode: 401,
      code: 'CREDENCIAIS_INVALIDAS',
      message: 'E-mail ou senha inválidos',
    });
  });

  it('aceita login com e-mail em maiúsculas (normalização)', async () => {
    const email = emailAleatorio();
    await criarUsuario(email);
    const resposta = await request(app.getHttpServer())
      .post(rota('login'))
      .send({ email: email.toUpperCase(), senha: 'senha123' })
      .expect(200);
    expect((resposta.body as CorpoSessao).usuario.email).toBe(email);
  });

  it('retorna o usuário atual com access token válido', async () => {
    const resposta = await request(app.getHttpServer())
      .get(rota('me'))
      .set('Cookie', `access_token=${sessaoCompartilhada.access}`)
      .expect(200);
    expect((resposta.body as CorpoSessao).usuario.email).toBe(
      sessaoCompartilhada.email,
    );
  });

  it('rejeita /me sem access token', async () => {
    const resposta = await request(app.getHttpServer())
      .get(rota('me'))
      .expect(401);
    expect(resposta.body).toEqual({
      statusCode: 401,
      code: 'NAO_AUTENTICADO',
      message: 'Autenticação necessária',
    });
  });

  it('renova a sessão mantendo a expiração absoluta original', async () => {
    const sessaoAntes = await SessaoModel.unscoped().findOne({
      where: { refresh_token_hash: hashDe(sessaoCompartilhada.refresh) },
    });
    expect(sessaoAntes).not.toBeNull();

    const renovacao = await request(app.getHttpServer())
      .post(rota('refresh'))
      .set('Cookie', `refresh_token=${sessaoCompartilhada.refresh}`)
      .expect(200);
    expect((renovacao.body as CorpoSessao).usuario.email).toBe(
      sessaoCompartilhada.email,
    );

    const cookiesRenovacao = (renovacao.headers['set-cookie'] ??
      []) as string[];
    const refreshNovo = valorCookie(cookiesRenovacao, 'refresh_token');
    expect(refreshNovo).not.toBe(sessaoCompartilhada.refresh);

    const sessaoDepois = await SessaoModel.unscoped().findOne({
      where: { refresh_token_hash: hashDe(refreshNovo) },
    });
    expect(sessaoDepois).not.toBeNull();
    expect(sessaoDepois?.expira_em.getTime()).toBe(
      sessaoAntes?.expira_em.getTime(),
    );
    expect(sessaoDepois?.revogado_em).toBeNull();

    const restanteSegundos = Math.ceil(
      ((sessaoAntes?.expira_em.getTime() ?? 0) - Date.now()) / 1000,
    );
    expect(maxAgeCookie(cookiesRenovacao, 'refresh_token')).toBeLessThanOrEqual(
      restanteSegundos,
    );
    expect(maxAgeCookie(cookiesRenovacao, 'refresh_token')).toBeLessThanOrEqual(
      SETE_DIAS_SEGUNDOS,
    );
  });

  it('rejeita refresh de sessão expirada', async () => {
    const usuarioId = await criarUsuario();
    const refresh = await criarSessaoNoBanco(
      usuarioId,
      new Date(Date.now() - 60 * 1000),
    );

    const resposta = await request(app.getHttpServer())
      .post(rota('refresh'))
      .set('Cookie', `refresh_token=${refresh}`)
      .expect(401);
    expect(resposta.body).toEqual({
      statusCode: 401,
      code: 'SESSAO_EXPIRADA',
      message: 'Sessão expirada. Faça login novamente',
    });
  });

  it('permite apenas uma renovação concorrente com o mesmo refresh', async () => {
    const usuarioId = await criarUsuario();
    const refresh = await criarSessaoNoBanco(
      usuarioId,
      new Date(Date.now() + 60 * 60 * 1000),
    );

    const [primeira, segunda] = await Promise.all([
      request(app.getHttpServer())
        .post(rota('refresh'))
        .set('Cookie', `refresh_token=${refresh}`),
      request(app.getHttpServer())
        .post(rota('refresh'))
        .set('Cookie', `refresh_token=${refresh}`),
    ]);

    const codigos = [primeira.status, segunda.status].sort();
    expect(codigos).toEqual([200, 401]);

    const vencedora = primeira.status === 200 ? primeira : segunda;
    const cookiesVencedor = (vencedora.headers['set-cookie'] ?? []) as string[];
    const refreshVencedor = valorCookie(cookiesVencedor, 'refresh_token');

    const sessaoVencedora = await SessaoModel.unscoped().findOne({
      where: { refresh_token_hash: hashDe(refreshVencedor) },
    });
    expect(sessaoVencedora).not.toBeNull();
    expect(sessaoVencedora?.revogado_em).toBeNull();

    const sessaoAntiga = await SessaoModel.unscoped().findOne({
      where: { refresh_token_hash: hashDe(refresh) },
    });
    expect(sessaoAntiga).toBeNull();
  });

  it('encerra a sessão no logout, limpa cookies e bloqueia o refresh', async () => {
    const usuarioId = await criarUsuario();
    const refresh = await criarSessaoNoBanco(
      usuarioId,
      new Date(Date.now() + 60 * 60 * 1000),
    );
    const hash = hashDe(refresh);

    const logout = await request(app.getHttpServer())
      .post(rota('logout'))
      .set('Cookie', `refresh_token=${refresh}`)
      .expect(204);

    const cookiesLogout = (logout.headers['set-cookie'] ?? []) as string[];
    expect(maxAgeCookie(cookiesLogout, 'access_token')).toBe(0);
    expect(maxAgeCookie(cookiesLogout, 'refresh_token')).toBe(0);

    const sessao = await SessaoModel.unscoped().findOne({
      where: { refresh_token_hash: hash },
    });
    expect(sessao?.revogado_em).not.toBeNull();

    await request(app.getHttpServer())
      .post(rota('refresh'))
      .set('Cookie', `refresh_token=${refresh}`)
      .expect(401);
  });

  it('limita tentativas de login com 429', async () => {
    const email = emailAleatorio();
    for (let tentativa = 0; tentativa < 5; tentativa += 1) {
      await request(appThrottle.getHttpServer())
        .post(rota('login'))
        .send({ email, senha: 'senha-errada' })
        .expect(401);
    }
    const resposta = await request(appThrottle.getHttpServer())
      .post(rota('login'))
      .send({ email, senha: 'senha-errada' })
      .expect(429);
    expect(resposta.body).toEqual({
      statusCode: 429,
      code: 'LIMITE_TENTATIVAS',
      message: 'Muitas tentativas. Aguarde um momento e tente novamente',
    });
  });
});
