import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { InferCreationAttributes } from 'sequelize';
import {
  ForeignKeyConstraintError,
  UniqueConstraintError,
  ValidationError,
} from 'sequelize';
import { AppModule } from '../src/app.module';
import { SessaoModel } from '../src/sessoes/sessao.model';
import { UsuarioModel } from '../src/usuarios/usuario.model';

function dadosUsuario(): InferCreationAttributes<UsuarioModel> {
  return {
    nome: 'Ana Teste',
    email: `ana.${crypto.randomUUID()}@exemplo.com`,
    senha_hash: 'hash-da-senha-em-bcrypt',
  };
}

describe('Repositórios de usuário e sessão (e2e)', () => {
  let app: INestApplication;
  const idsUsuariosDaSuite: string[] = [];
  const idsSessoesDaSuite: string[] = [];
  let sentinela: UsuarioModel | undefined;
  let sessaoSentinela: SessaoModel | undefined;

  async function criarUsuarioDaSuite(): Promise<UsuarioModel> {
    const usuario = await UsuarioModel.create(dadosUsuario());
    idsUsuariosDaSuite.push(usuario.id);
    return usuario;
  }

  async function criarSessaoDaSuite(
    dados: InferCreationAttributes<SessaoModel>,
  ): Promise<SessaoModel> {
    const sessao = await SessaoModel.create(dados);
    idsSessoesDaSuite.push(sessao.id);
    return sessao;
  }

  async function limparDadosDaSuite(): Promise<void> {
    if (idsSessoesDaSuite.length > 0) {
      await SessaoModel.unscoped().destroy({
        where: { id: idsSessoesDaSuite },
      });
    }
    if (idsUsuariosDaSuite.length > 0) {
      await UsuarioModel.destroy({ where: { id: idsUsuariosDaSuite } });
    }
  }

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
    sentinela = await UsuarioModel.create(dadosUsuario());
    sessaoSentinela = await SessaoModel.create({
      usuario_id: sentinela.id,
      refresh_token_hash: `sentinela-${crypto.randomUUID()}`,
      expira_em: new Date(),
    });
  });

  afterAll(async () => {
    await limparDadosDaSuite();
    if (sessaoSentinela !== undefined) {
      await SessaoModel.unscoped().destroy({
        where: { id: sessaoSentinela.id },
      });
    }
    if (sentinela !== undefined) {
      await UsuarioModel.destroy({ where: { id: sentinela.id } });
    }
    await app.close();
  });

  it('cria usuário com id UUID e criado_em gerados pelo banco', async () => {
    const usuario = await criarUsuarioDaSuite();
    expect(usuario.id).toMatch(/^[0-9a-f-]{36}$/i);
    expect(usuario.criado_em).toBeInstanceOf(Date);
  });

  it('rejeita e-mail duplicado sem diferenciar maiúsculas e minúsculas', async () => {
    const usuario = await criarUsuarioDaSuite();
    const duplicado = dadosUsuario();
    duplicado.email = usuario.email.toUpperCase();
    await expect(UsuarioModel.create(duplicado)).rejects.toThrow(
      UniqueConstraintError,
    );
  });

  it('rejeita refresh_token_hash duplicado', async () => {
    const usuario = await criarUsuarioDaSuite();
    const hashRepetido = `repetido-${crypto.randomUUID()}`;
    await criarSessaoDaSuite({
      usuario_id: usuario.id,
      refresh_token_hash: hashRepetido,
      expira_em: new Date(),
    });
    await expect(
      SessaoModel.create({
        usuario_id: usuario.id,
        refresh_token_hash: hashRepetido,
        expira_em: new Date(),
      }),
    ).rejects.toThrow(UniqueConstraintError);
  });

  it('exige expira_em na criação da sessão', async () => {
    const usuario = await criarUsuarioDaSuite();
    const semExpiraEm = {
      usuario_id: usuario.id,
      refresh_token_hash: crypto.randomUUID(),
    } as unknown as InferCreationAttributes<SessaoModel>;
    await expect(SessaoModel.create(semExpiraEm)).rejects.toThrow(
      ValidationError,
    );
  });

  it('rejeita sessão para usuário inexistente', async () => {
    await expect(
      SessaoModel.create({
        usuario_id: crypto.randomUUID(),
        refresh_token_hash: crypto.randomUUID(),
        expira_em: new Date(),
      }),
    ).rejects.toThrow(ForeignKeyConstraintError);
  });

  it('sessão revogada fica fora da consulta padrão', async () => {
    const usuario = await criarUsuarioDaSuite();
    const ativa = await criarSessaoDaSuite({
      usuario_id: usuario.id,
      refresh_token_hash: crypto.randomUUID(),
      expira_em: new Date(),
    });
    const revogada = await criarSessaoDaSuite({
      usuario_id: usuario.id,
      refresh_token_hash: crypto.randomUUID(),
      expira_em: new Date(),
      revogado_em: new Date(),
    });

    const padrao = await SessaoModel.findAll();
    const idsPadrao = padrao.map((sessao) => sessao.id);
    expect(idsPadrao).toContain(ativa.id);
    expect(idsPadrao).not.toContain(revogada.id);

    const revogadas = await SessaoModel.scope('revogadas').findAll();
    const idsRevogadas = revogadas.map((sessao) => sessao.id);
    expect(idsRevogadas).toContain(revogada.id);
    expect(idsRevogadas).not.toContain(ativa.id);

    const historico = await SessaoModel.unscoped().findAll();
    const idsHistorico = historico.map((sessao) => sessao.id);
    expect(idsHistorico).toContain(ativa.id);
    expect(idsHistorico).toContain(revogada.id);
  });

  it('limpa apenas os dados da suíte e preserva registros preexistentes', async () => {
    const usuario = await criarUsuarioDaSuite();
    const sessao = await criarSessaoDaSuite({
      usuario_id: usuario.id,
      refresh_token_hash: crypto.randomUUID(),
      expira_em: new Date(),
    });

    await limparDadosDaSuite();

    expect(await UsuarioModel.findByPk(usuario.id)).toBeNull();
    expect(await SessaoModel.unscoped().findByPk(sessao.id)).toBeNull();

    expect(sentinela?.id).toBeDefined();
    expect(sessaoSentinela?.id).toBeDefined();
    const sentinelaApos = await UsuarioModel.findByPk(sentinela?.id);
    expect(sentinelaApos?.id).toBe(sentinela?.id);
    const sessaoSentinelaApos = await SessaoModel.unscoped().findByPk(
      sessaoSentinela?.id,
    );
    expect(sessaoSentinelaApos?.id).toBe(sessaoSentinela?.id);
  });
});
