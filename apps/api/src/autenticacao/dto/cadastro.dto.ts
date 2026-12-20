import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export const TAMANHO_MAXIMO_NOME = 120;

export class CadastroDto {
  @Transform(({ value }: { value: unknown }): unknown =>
    typeof value === 'string' && value.trim().length > 0 ? value.trim() : '',
  )
  @IsString({ message: 'O nome deve ser um texto' })
  @IsNotEmpty({ message: 'Informe o nome' })
  @MaxLength(TAMANHO_MAXIMO_NOME, {
    message: 'O nome deve ter no máximo 120 caracteres',
  })
  nome!: string;

  @Transform(({ value }: { value: unknown }): unknown =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail({}, { message: 'Informe um e-mail válido' })
  email!: string;

  @IsString({ message: 'A senha deve ser um texto' })
  @MinLength(6, { message: 'A senha deve ter no mínimo 6 caracteres' })
  senha!: string;
}
