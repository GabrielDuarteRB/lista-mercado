import { Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/sequelize';
import type { Sequelize } from 'sequelize-typescript';
import { SessaoModel } from '../../sessoes/sessao.model';
import { UsuarioModel } from '../../usuarios/usuario.model';
import type {
  ContaCriada,
  DadosNovaSessao,
  DadosNovoUsuario,
  DadosSessaoCadastro,
  RepositorioCadastro,
} from '../portas/repositorio-cadastro';

@Injectable()
export class RepositorioCadastroSequelize implements RepositorioCadastro {
  constructor(
    @InjectConnection()
    private readonly sequelize: Sequelize,
  ) {}

  async criarContaComSessao(
    usuario: DadosNovoUsuario,
    sessao: DadosSessaoCadastro,
  ): Promise<ContaCriada> {
    return this.sequelize.transaction(async (transacao) => {
      const novoUsuario = await UsuarioModel.create(
        { ...usuario },
        { transaction: transacao },
      );
      const novaSessao = await SessaoModel.create(
        {
          usuario_id: novoUsuario.id,
          refresh_token_hash: sessao.refresh_token_hash,
          expira_em: sessao.expira_em,
        },
        { transaction: transacao },
      );
      return { usuario: novoUsuario, sessao: novaSessao };
    });
  }

  criarSessaoParaUsuario(dados: DadosNovaSessao): Promise<SessaoModel> {
    return SessaoModel.create({ ...dados });
  }
}
