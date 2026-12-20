import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { CODIGOS_ERRO } from '../compartilhado/erros/codigos-erro';
import { ExcecaoNegocio } from '../compartilhado/erros/excecao-negocio';
import type { RespostaUsuarioDto } from './dto/resposta-usuario.dto';
import type { RepositorioSessoes } from './portas/repositorio-sessoes';
import { REPOSITORIO_SESSOES } from './portas/repositorio-sessoes';
import type { RepositorioUsuarios } from './portas/repositorio-usuarios';
import { REPOSITORIO_USUARIOS } from './portas/repositorio-usuarios';
import { ServicoTokens } from './servico-tokens';

export interface ResultadoRenovacao {
  readonly usuario: RespostaUsuarioDto;
  readonly accessToken: string;
  readonly refreshToken: string;
  readonly restanteRefreshMs: number;
}

@Injectable()
export class ServicoSessao {
  constructor(
    @Inject(REPOSITORIO_USUARIOS)
    private readonly repositorioUsuarios: RepositorioUsuarios,
    @Inject(REPOSITORIO_SESSOES)
    private readonly repositorioSessoes: RepositorioSessoes,
    private readonly servicoTokens: ServicoTokens,
  ) {}

  async usuarioAtual(
    accessToken: string | undefined,
  ): Promise<RespostaUsuarioDto> {
    const usuarioId =
      accessToken === undefined
        ? null
        : this.servicoTokens.verificarAccessToken(accessToken);
    if (usuarioId === null) {
      throw new ExcecaoNegocio(
        CODIGOS_ERRO.NAO_AUTENTICADO,
        HttpStatus.UNAUTHORIZED,
      );
    }
    const usuario = await this.repositorioUsuarios.buscarPorId(usuarioId);
    if (usuario === null) {
      throw new ExcecaoNegocio(
        CODIGOS_ERRO.NAO_AUTENTICADO,
        HttpStatus.UNAUTHORIZED,
      );
    }
    return { id: usuario.id, nome: usuario.nome, email: usuario.email };
  }

  async renovar(refreshToken: string | undefined): Promise<ResultadoRenovacao> {
    const sessao = await this.buscarSessaoValida(refreshToken);
    const usuario = await this.repositorioUsuarios.buscarPorId(
      sessao.usuario_id,
    );
    if (usuario === null) {
      throw new ExcecaoNegocio(
        CODIGOS_ERRO.SESSAO_EXPIRADA,
        HttpStatus.UNAUTHORIZED,
      );
    }

    const novoRefresh = this.servicoTokens.gerarRefreshToken();
    const atualizadas = await this.repositorioSessoes.atualizarRefreshToken(
      this.servicoTokens.hashRefreshToken(refreshToken ?? ''),
      novoRefresh.hash,
    );
    if (atualizadas !== 1) {
      throw new ExcecaoNegocio(
        CODIGOS_ERRO.SESSAO_EXPIRADA,
        HttpStatus.UNAUTHORIZED,
      );
    }

    const restanteRefreshMs = sessao.expira_em.getTime() - Date.now();
    return {
      usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email },
      accessToken: this.servicoTokens.gerarAccessToken(usuario.id),
      refreshToken: novoRefresh.token,
      restanteRefreshMs,
    };
  }

  async encerrar(refreshToken: string | undefined): Promise<void> {
    if (refreshToken === undefined) {
      return;
    }
    await this.repositorioSessoes.revogarPorHash(
      this.servicoTokens.hashRefreshToken(refreshToken),
    );
  }

  private async buscarSessaoValida(refreshToken: string | undefined) {
    if (refreshToken === undefined) {
      throw new ExcecaoNegocio(
        CODIGOS_ERRO.SESSAO_EXPIRADA,
        HttpStatus.UNAUTHORIZED,
      );
    }
    const sessao = await this.repositorioSessoes.buscarPorHash(
      this.servicoTokens.hashRefreshToken(refreshToken),
    );
    const valida =
      sessao !== null &&
      sessao.revogado_em === null &&
      sessao.expira_em.getTime() > Date.now();
    if (!valida || sessao === null) {
      throw new ExcecaoNegocio(
        CODIGOS_ERRO.SESSAO_EXPIRADA,
        HttpStatus.UNAUTHORIZED,
      );
    }
    return sessao;
  }
}
