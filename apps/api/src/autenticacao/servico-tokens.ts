import { createHash, randomBytes } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import jwt from 'jsonwebtoken';
import type { VariaveisAmbiente } from '../configuracao/variaveis-ambiente';
import {
  VALIDADE_ACCESS_TOKEN_MS,
  VALIDADE_REFRESH_TOKEN_MS,
} from './constantes-autenticacao';

@Injectable()
export class ServicoTokens {
  constructor(
    private readonly config: ConfigService<VariaveisAmbiente, true>,
  ) {}

  gerarAccessToken(usuarioId: string): string {
    return jwt.sign({ sub: usuarioId }, this.segredo(), {
      expiresIn: VALIDADE_ACCESS_TOKEN_MS / 1000,
    });
  }

  verificarAccessToken(token: string): string | null {
    try {
      const decodificado = jwt.verify(token, this.segredo()) as jwt.JwtPayload;
      return typeof decodificado.sub === 'string' ? decodificado.sub : null;
    } catch {
      return null;
    }
  }

  gerarRefreshToken(): {
    token: string;
    hash: string;
    expiraEm: Date;
  } {
    const token = randomBytes(48).toString('base64url');
    return {
      token,
      hash: this.hashRefreshToken(token),
      expiraEm: new Date(Date.now() + VALIDADE_REFRESH_TOKEN_MS),
    };
  }

  hashRefreshToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private segredo(): string {
    return this.config.get('AUTH_TOKEN_SEGREDO', { infer: true });
  }
}
