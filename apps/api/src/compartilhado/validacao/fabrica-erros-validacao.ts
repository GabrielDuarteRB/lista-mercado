import { BadRequestException, HttpStatus } from '@nestjs/common';
import type { ValidationError } from 'class-validator';
import { CODIGOS_ERRO } from '../erros/codigos-erro';
import { MENSAGENS_ERRO } from '../erros/mensagens-erro';

export type CamposValidacao = Readonly<Record<string, readonly string[]>>;

const MENSAGENS_TRADUZIDAS: Readonly<Record<string, string>> = {
  whitelistValidation: 'Campo não permitido',
};

function traduzirConstraints(constraints: Record<string, string>): string[] {
  return Object.entries(constraints).map(
    ([chave, mensagem]) => MENSAGENS_TRADUZIDAS[chave] ?? mensagem,
  );
}

export function fabricaErrosValidacao(
  erros: ValidationError[],
): BadRequestException {
  return new BadRequestException({
    statusCode: HttpStatus.BAD_REQUEST,
    code: CODIGOS_ERRO.ERRO_VALIDACAO,
    message: MENSAGENS_ERRO[CODIGOS_ERRO.ERRO_VALIDACAO],
    campos: agruparPorCampo(erros),
  });
}

function agruparPorCampo(
  erros: ValidationError[],
  prefixo = '',
): Record<string, string[]> {
  const campos: Record<string, string[]> = {};
  for (const erro of erros) {
    const nome = `${prefixo}${erro.property}`;
    if (erro.constraints) {
      campos[nome] = traduzirConstraints(erro.constraints);
    }
    if (erro.children && erro.children.length > 0) {
      Object.assign(campos, agruparPorCampo(erro.children, `${nome}.`));
    }
  }
  return campos;
}
