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

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await UsuarioModel.truncate({ cascade: true });
    await app.close();
  });

  it('cria usuário com id UUID e criado_em gerados pelo banco', async () => {
    const usuario = await UsuarioModel.create(dadosUsuario());
    expect(usuario.id).toMatch(/^[0-9a-f-]{36}$/i);
    expect(usuario.criado_em).toBeInstanceOf(Date);
  });

  it('rejeita e-mail duplicado sem diferenciar maiúsculas e minúsculas', async () => {
    const dados = dadosUsuario();
    await UsuarioModel.create(dados);
    await expect(
      UsuarioModel.create({ ...dados, email: dados.email.toUpperCase() }),
    ).rejects.toThrow(UniqueConstraintError);
  });

  it('rejeita refresh_token_hash duplicado', async () => {
    const usuario = await UsuarioModel.create(dadosUsuario());
    const dadosSessao = {
      usuario_id: usuario.id,
      refresh_token_hash: 'hash-repetido',
      expira_em: new Date(),
    };
    await SessaoModel.create(dadosSessao);
    await expect(SessaoModel.create(dadosSessao)).rejects.toThrow(
      UniqueConstraintError,
    );
  });

  it('exige expira_em na criação da sessão', async () => {
    const usuario = await UsuarioModel.create(dadosUsuario());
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
    const usuario = await UsuarioModel.create(dadosUsuario());
    const ativa = await SessaoModel.create({
      usuario_id: usuario.id,
      refresh_token_hash: crypto.randomUUID(),
      expira_em: new Date(),
    });
    const revogada = await SessaoModel.create({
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
});
