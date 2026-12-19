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
  return variaveis;
}
