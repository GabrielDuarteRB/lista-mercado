import { plainToInstance } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
  Validate,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  validateSync,
} from 'class-validator';

export const AMBIENTES = ['development', 'test', 'production'] as const;
export type Ambiente = (typeof AMBIENTES)[number];
export const AMBIENTE_TESTE: Ambiente = 'test';
export type MesmoSiteCookie = 'lax' | 'strict' | 'none';

@ValidatorConstraint({ name: 'fusoHorarioValido', async: false })
export class ValidadorFusoHorario implements ValidatorConstraintInterface {
  validate(valor: unknown): boolean {
    if (typeof valor !== 'string') {
      return false;
    }
    try {
      new Intl.DateTimeFormat('pt-BR', { timeZone: valor });
      return true;
    } catch {
      return false;
    }
  }

  defaultMessage(): string {
    return 'FUSO_HORARIO_NEGOCIO deve ser um fuso horário válido (ex.: America/Sao_Paulo)';
  }
}

export class VariaveisAmbiente {
  @IsIn([...AMBIENTES])
  @IsOptional()
  NODE_ENV: Ambiente = 'development';

  @IsInt()
  @Min(1)
  @Max(65535)
  @IsOptional()
  PORT: number = 3000;

  @Validate(ValidadorFusoHorario)
  @IsOptional()
  FUSO_HORARIO_NEGOCIO: string = 'America/Sao_Paulo';

  @IsString()
  @IsNotEmpty()
  DB_HOST!: string;

  @IsInt()
  @Min(1)
  @Max(65535)
  @IsOptional()
  DB_PORT: number = 5432;

  @IsString()
  @IsNotEmpty()
  DB_USER!: string;

  @IsString()
  @IsNotEmpty()
  DB_PASSWORD!: string;

  @IsString()
  @IsNotEmpty()
  @IsOptional()
  DB_NAME?: string;

  @IsString()
  @IsOptional()
  DB_NAME_TEST: string = 'lista_mercado_test';

  @IsString()
  @IsOptional()
  CORS_ORIGINS: string = 'http://localhost:5173';

  @IsString()
  @IsNotEmpty()
  AUTH_TOKEN_SEGREDO!: string;

  @IsInt()
  @Min(1)
  @Max(1000)
  @IsOptional()
  LIMITE_TENTATIVAS_LOGIN: number = 5;

  @IsInt()
  @Min(1000)
  @Max(24 * 60 * 60 * 1000)
  @IsOptional()
  JANELA_TENTATIVAS_LOGIN_MS: number = 60_000;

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
  @Max(65535)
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
  if (variaveis.NODE_ENV !== AMBIENTE_TESTE && !variaveis.DB_NAME) {
    throw new Error(
      'Configuração de ambiente inválida: DB_NAME é obrigatória fora do ambiente de teste',
    );
  }
  const secureEfetivo =
    variaveis.NODE_ENV !== 'development' || variaveis.COOKIE_SECURE === 'true';
  if (variaveis.COOKIE_SAMESITE === 'none' && !secureEfetivo) {
    throw new Error(
      'Configuração de ambiente inválida: COOKIE_SAMESITE=none exige Secure (NODE_ENV fora de development ou COOKIE_SECURE=true)',
    );
  }
  return variaveis;
}
