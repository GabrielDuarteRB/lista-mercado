import { createHash } from 'node:crypto';
import { ConfigService } from '@nestjs/config';
import jwt from 'jsonwebtoken';
import type { VariaveisAmbiente } from '../configuracao/variaveis-ambiente';
import { ServicoTokens } from './servico-tokens';

const SEGREDO_TESTE = 'segredo-de-teste-unitario';
const SETE_DIAS_MS = 7 * 24 * 60 * 60 * 1000;
const QUATRO_HORAS_SEGUNDOS = 4 * 60 * 60;

function criarServico(): ServicoTokens {
  return new ServicoTokens(
    new ConfigService<VariaveisAmbiente, true>({
      AUTH_TOKEN_SEGREDO: SEGREDO_TESTE,
    }),
  );
}

describe('ServicoTokens', () => {
  it('gera access token verificável com o mesmo segredo e o id do usuário', () => {
    const token = criarServico().gerarAccessToken('id-do-usuario');
    const decodificado = jwt.verify(token, SEGREDO_TESTE) as jwt.JwtPayload;
    expect(decodificado.sub).toBe('id-do-usuario');
  });

  it('gera access token com validade de 4 horas', () => {
    const token = criarServico().gerarAccessToken('id-do-usuario');
    const decodificado = jwt.decode(token) as jwt.JwtPayload;
    expect(decodificado.exp - decodificado.iat).toBe(QUATRO_HORAS_SEGUNDOS);
  });

  it('gera refresh tokens distintos, com hash SHA-256 e expiração de 7 dias', () => {
    const servico = criarServico();
    const primeiro = servico.gerarRefreshToken();
    const segundo = servico.gerarRefreshToken();

    expect(primeiro.token).not.toBe(segundo.token);
    expect(primeiro.hash).toMatch(/^[0-9a-f]{64}$/);
    expect(primeiro.hash).toBe(
      createHash('sha256').update(primeiro.token).digest('hex'),
    );

    const restanteMs = primeiro.expiraEm.getTime() - Date.now();
    expect(restanteMs).toBeGreaterThan(SETE_DIAS_MS - 2 * 60 * 1000);
    expect(restanteMs).toBeLessThan(SETE_DIAS_MS + 2 * 60 * 1000);
  });
});
