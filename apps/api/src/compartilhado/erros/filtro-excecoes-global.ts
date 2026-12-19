import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import { CODIGOS_ERRO } from './codigos-erro';
import type { CodigoErro } from './codigos-erro';
import { ExcecaoNegocio } from './excecao-negocio';
import { MENSAGENS_ERRO } from './mensagens-erro';
import type { CamposValidacao } from '../validacao/fabrica-erros-validacao';

interface CorpoErro {
  readonly statusCode: number;
  readonly code: CodigoErro;
  readonly message: string;
  readonly campos?: CamposValidacao;
}

const CODIGO_POR_STATUS: Readonly<Partial<Record<number, CodigoErro>>> = {
  [HttpStatus.BAD_REQUEST]: CODIGOS_ERRO.REQUISICAO_INVALIDA,
  [HttpStatus.UNAUTHORIZED]: CODIGOS_ERRO.NAO_AUTENTICADO,
  [HttpStatus.FORBIDDEN]: CODIGOS_ERRO.SEM_PERMISSAO,
  [HttpStatus.NOT_FOUND]: CODIGOS_ERRO.NAO_ENCONTRADO,
  [HttpStatus.CONFLICT]: CODIGOS_ERRO.CONFLITO,
  [HttpStatus.UNPROCESSABLE_ENTITY]: CODIGOS_ERRO.ERRO_VALIDACAO,
  [HttpStatus.TOO_MANY_REQUESTS]: CODIGOS_ERRO.LIMITE_TENTATIVAS,
};

@Catch()
export class FiltroExcecoesGlobal implements ExceptionFilter {
  private readonly logger = new Logger(FiltroExcecoesGlobal.name);

  catch(excecao: unknown, host: ArgumentsHost): void {
    const corpo = this.montarCorpoErro(excecao);
    if (!(excecao instanceof HttpException)) {
      this.logger.error(
        excecao instanceof Error ? excecao.message : String(excecao),
        excecao instanceof Error ? excecao.stack : undefined,
      );
    }
    const resposta = host.switchToHttp().getResponse<Response>();
    resposta.status(corpo.statusCode).json(corpo);
  }

  private montarCorpoErro(excecao: unknown): CorpoErro {
    if (excecao instanceof ExcecaoNegocio) {
      return {
        statusCode: excecao.getStatus(),
        code: excecao.codigo,
        message: excecao.message,
      };
    }
    if (excecao instanceof HttpException) {
      return this.montarCorpoErroHttp(excecao);
    }
    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      code: CODIGOS_ERRO.ERRO_INTERNO,
      message: MENSAGENS_ERRO[CODIGOS_ERRO.ERRO_INTERNO],
    };
  }

  private montarCorpoErroHttp(excecao: HttpException): CorpoErro {
    const statusCode = excecao.getStatus();
    const corpoEstruturado = extrairCorpoEstruturado(excecao.getResponse());
    if (corpoEstruturado) {
      return { ...corpoEstruturado, statusCode };
    }
    const codigo = CODIGO_POR_STATUS[statusCode] ?? CODIGOS_ERRO.ERRO_INTERNO;
    return { statusCode, code: codigo, message: MENSAGENS_ERRO[codigo] };
  }
}

type CorpoErroSemStatus = Omit<CorpoErro, 'statusCode'>;

function extrairCorpoEstruturado(
  detalhe: string | object,
): CorpoErroSemStatus | undefined {
  if (typeof detalhe === 'string') {
    return undefined;
  }
  if (
    'code' in detalhe &&
    typeof detalhe.code === 'string' &&
    'message' in detalhe &&
    typeof detalhe.message === 'string'
  ) {
    const campos = lerCamposValidacao(detalhe);
    return {
      code: detalhe.code as CodigoErro,
      message: detalhe.message,
      ...(campos === undefined ? {} : { campos }),
    };
  }
  return undefined;
}

function lerCamposValidacao(detalhe: object): CamposValidacao | undefined {
  if (
    'campos' in detalhe &&
    typeof detalhe.campos === 'object' &&
    detalhe.campos !== null
  ) {
    return detalhe.campos as CamposValidacao;
  }
  return undefined;
}
