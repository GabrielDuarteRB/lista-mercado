import { HttpException } from '@nestjs/common';
import type { CodigoErro } from './codigos-erro';
import { MENSAGENS_ERRO } from './mensagens-erro';

export class ExcecaoNegocio extends HttpException {
  readonly codigo: CodigoErro;

  constructor(codigo: CodigoErro, status: number, mensagem?: string) {
    super(mensagem ?? MENSAGENS_ERRO[codigo], status);
    this.codigo = codigo;
  }
}
