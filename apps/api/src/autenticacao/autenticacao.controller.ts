import { Body, Controller, Inject, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import { CONFIGURACAO_APP } from '../configuracao/configuracao-app';
import type { ConfiguracaoApp } from '../configuracao/configuracao-app';
import { ROTAS_API } from '../compartilhado/constantes/constantes-api';
import {
  CAMINHO_COOKIE_REFRESH,
  NOMES_COOKIES_SESSAO,
  VALIDADE_ACCESS_TOKEN_MS,
  VALIDADE_REFRESH_TOKEN_MS,
} from './constantes-autenticacao';
import { CadastroDto } from './dto/cadastro.dto';
import type { RespostaCadastroDto } from './dto/resposta-usuario.dto';
import type { ResultadoCadastro } from './servico-cadastro';
import { ServicoCadastro } from './servico-cadastro';

@Controller(ROTAS_API.AUTENTICACAO)
export class AutenticacaoController {
  constructor(
    private readonly servicoCadastro: ServicoCadastro,
    @Inject(CONFIGURACAO_APP)
    private readonly configuracao: ConfiguracaoApp,
  ) {}

  @Post('cadastro')
  async cadastrar(
    @Body() dto: CadastroDto,
    @Res({ passthrough: true }) resposta: Response,
  ): Promise<RespostaCadastroDto> {
    const resultado = await this.servicoCadastro.cadastrar(dto);
    this.gravarCookiesSessao(resposta, resultado);
    return { usuario: resultado.usuario };
  }

  private gravarCookiesSessao(
    resposta: Response,
    resultado: ResultadoCadastro,
  ): void {
    const { sameSite, secure } = this.configuracao.cookies;
    resposta.cookie(NOMES_COOKIES_SESSAO.ACCESS_TOKEN, resultado.accessToken, {
      httpOnly: true,
      sameSite,
      secure,
      maxAge: VALIDADE_ACCESS_TOKEN_MS,
      path: '/',
    });
    resposta.cookie(
      NOMES_COOKIES_SESSAO.REFRESH_TOKEN,
      resultado.refreshToken,
      {
        httpOnly: true,
        sameSite,
        secure,
        maxAge: VALIDADE_REFRESH_TOKEN_MS,
        path: CAMINHO_COOKIE_REFRESH,
      },
    );
  }
}
