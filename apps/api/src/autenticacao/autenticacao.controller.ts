import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { ThrottlerGuard } from '@nestjs/throttler';
import { ROTAS_API } from '../compartilhado/constantes/constantes-api';
import { CadastroDto } from './dto/cadastro.dto';
import type { RespostaCadastroDto } from './dto/resposta-usuario.dto';
import { LoginDto } from './dto/login.dto';
import { NOMES_COOKIES_SESSAO } from './constantes-autenticacao';
import { ServicoCadastro } from './servico-cadastro';
import { ServicoLogin } from './servico-login';
import { ServicoSessao } from './servico-sessao';
import { ServicoCookies } from './servico-cookies';

@Controller(ROTAS_API.AUTENTICACAO)
export class AutenticacaoController {
  constructor(
    private readonly servicoCadastro: ServicoCadastro,
    private readonly servicoLogin: ServicoLogin,
    private readonly servicoSessao: ServicoSessao,
    private readonly servicoCookies: ServicoCookies,
  ) {}

  @Post('cadastro')
  async cadastrar(
    @Body() dto: CadastroDto,
    @Res({ passthrough: true }) resposta: Response,
  ): Promise<RespostaCadastroDto> {
    const resultado = await this.servicoCadastro.cadastrar(dto);
    this.servicoCookies.gravarSessao(resposta, resultado);
    return { usuario: resultado.usuario };
  }

  @UseGuards(ThrottlerGuard)
  @HttpCode(HttpStatus.OK)
  @Post('login')
  async entrar(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) resposta: Response,
  ): Promise<RespostaCadastroDto> {
    const resultado = await this.servicoLogin.entrar(dto);
    this.servicoCookies.gravarSessao(resposta, resultado);
    return { usuario: resultado.usuario };
  }

  @HttpCode(HttpStatus.OK)
  @Post('refresh')
  async renovar(
    @Req() requisicao: Request,
    @Res({ passthrough: true }) resposta: Response,
  ): Promise<RespostaCadastroDto> {
    const resultado = await this.servicoSessao.renovar(
      cookieRefresh(requisicao),
    );
    this.servicoCookies.gravarSessao(resposta, resultado);
    return { usuario: resultado.usuario };
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('logout')
  async sair(
    @Req() requisicao: Request,
    @Res({ passthrough: true }) resposta: Response,
  ): Promise<void> {
    await this.servicoSessao.encerrar(cookieRefresh(requisicao));
    this.servicoCookies.limparSessao(resposta);
  }

  @Get('me')
  async usuarioAtual(@Req() requisicao: Request): Promise<RespostaCadastroDto> {
    const cookieAccess = lerCookie(
      requisicao,
      NOMES_COOKIES_SESSAO.ACCESS_TOKEN,
    );
    const usuario = await this.servicoSessao.usuarioAtual(cookieAccess);
    return { usuario };
  }
}

function lerCookie(requisicao: Request, nome: string): string | undefined {
  const cookies = requisicao.cookies as Record<string, unknown> | undefined;
  const cookie = cookies?.[nome];
  return typeof cookie === 'string' && cookie.length > 0 ? cookie : undefined;
}

function cookieRefresh(requisicao: Request): string | undefined {
  return lerCookie(requisicao, NOMES_COOKIES_SESSAO.REFRESH_TOKEN);
}
