import { plainToInstance } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Min,
  validateSync,
} from 'class-validator';

export const AMBIENTES = ['development', 'test', 'production'] as const;
export type Ambiente = (typeof AMBIENTES)[number];
export type MesmoSiteCookie = 'lax' | 'strict' | 'none';

export class VariaveisAmbiente {
  @IsIn([...AMBIENTES])
  @IsOptional()
  NODE_ENV: Ambiente = 'development';

  @IsInt()
  @Min(1)
  @IsOptional()
  PORT: number = 3000;

  @IsString()
  @IsOptional()
  FUSO_HORARIO_NEGOCIO: string = 'America/Sao_Paulo';

  @IsString()
  DB_HOST!: string;

  @IsInt()
  @Min(1)
  @IsOptional()
  DB_PORT: number = 5432;

  @IsString()
  DB_USER!: string;

  @IsString()
  DB_PASSWORD!: string;

  @IsString()
  DB_NAME!: string;

  @IsString()
  @IsOptional()
  CORS_ORIGINS: string = 'http://localhost:5173';

  @IsIn(['lax', 'strict', 'none'])
  @IsOptional()
  COOKIE_SAMESITE: MesmoSiteCookie = 'lax';

  @IsIn(['true', 'false'])
  @IsOptional()
  COOKIE_SECURE: 'true' | 'false' = 'false';

  @IsString()
  @IsOptional()
  CONVITE_TOKEN_KEYS?: string;

  @IsString()
  @IsOptional()
  CONVITE_TOKEN_KEY_ATUAL?: string;

  @IsString()
  @IsOptional()
  SMTP_HOST?: string;

  @IsInt()
  @Min(1)
  @IsOptional()
  SMTP_PORT: number = 587;

  @IsString()
  @IsOptional()
  SMTP_USER?: string;

  @IsString()
  @IsOptional()
  SMTP_PASSWORD?: string;

  @IsString()
  @IsOptional()
  SMTP_FROM?: string;
}

export function validarVariaveisAmbiente(
  config: Record<string, unknown>,
): VariaveisAmbiente {
  const variaveis = plainToInstance(VariaveisAmbiente, config, {
    enableImplicitConversion: true,
  });
  const erros = validateSync(variaveis, {
    skipMissingProperties: false,
  });
  if (erros.length > 0) {
    const detalhes = erros
      .map((erro) => Object.values(erro.constraints ?? {}).join(', '))
      .join('; ');
    throw new Error(`Configuração de ambiente inválida: ${detalhes}`);
  }
  return variaveis;
}
