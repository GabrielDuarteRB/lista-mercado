import { Inject, Injectable } from '@nestjs/common';
import type { Response } from 'express';
import { CONFIGURACAO_APP } from '../configuracao/configuracao-app';
import type { ConfiguracaoApp } from '../configuracao/configuracao-app';
import {
  CAMINHO_COOKIE_REFRESH,
  NOMES_COOKIES_SESSAO,
  VALIDADE_ACCESS_TOKEN_MS,
  VALIDADE_REFRESH_TOKEN_MS,
} from './constantes-autenticacao';

@Injectable()
export class ServicoCookies {
  constructor(
    @Inject(CONFIGURACAO_APP)
    private readonly configuracao: ConfiguracaoApp,
  ) {}

  gravarSessao(
    resposta: Response,
    sessao: {
      accessToken: string;
      refreshToken: string;
      restanteRefreshMs?: number;
    },
  ): void {
    const { sameSite, secure } = this.configuracao.cookies;
    const restanteRefreshMs = Math.min(
      sessao.restanteRefreshMs ?? VALIDADE_REFRESH_TOKEN_MS,
      VALIDADE_REFRESH_TOKEN_MS,
    );
    resposta.cookie(NOMES_COOKIES_SESSAO.ACCESS_TOKEN, sessao.accessToken, {
      httpOnly: true,
      sameSite,
      secure,
      maxAge: Math.min(VALIDADE_ACCESS_TOKEN_MS, restanteRefreshMs),
      path: '/',
    });
    resposta.cookie(NOMES_COOKIES_SESSAO.REFRESH_TOKEN, sessao.refreshToken, {
      httpOnly: true,
      sameSite,
      secure,
      maxAge: restanteRefreshMs,
      path: CAMINHO_COOKIE_REFRESH,
    });
  }

  limparSessao(resposta: Response): void {
    const { sameSite, secure } = this.configuracao.cookies;
    resposta.cookie(NOMES_COOKIES_SESSAO.ACCESS_TOKEN, '', {
      httpOnly: true,
      sameSite,
      secure,
      maxAge: 0,
      path: '/',
    });
    resposta.cookie(NOMES_COOKIES_SESSAO.REFRESH_TOKEN, '', {
      httpOnly: true,
      sameSite,
      secure,
      maxAge: 0,
      path: CAMINHO_COOKIE_REFRESH,
    });
  }
}
