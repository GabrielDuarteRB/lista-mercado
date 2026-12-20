import type { UsuarioModel } from '../../usuarios/usuario.model';

export interface RespostaUsuarioDto {
  readonly id: string;
  readonly nome: string;
  readonly email: string;
}

export interface RespostaCadastroDto {
  readonly usuario: RespostaUsuarioDto;
}

export function paraRespostaUsuario(usuario: UsuarioModel): RespostaUsuarioDto {
  return { id: usuario.id, nome: usuario.nome, email: usuario.email };
}
