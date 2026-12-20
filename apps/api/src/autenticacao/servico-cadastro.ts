import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { hash } from 'bcryptjs';
import { UniqueConstraintError } from 'sequelize';
import { CODIGOS_ERRO } from '../compartilhado/erros/codigos-erro';
import { ExcecaoNegocio } from '../compartilhado/erros/excecao-negocio';
import type { UsuarioModel } from '../usuarios/usuario.model';
import { CUSTO_BCRYPT } from './constantes-autenticacao';
import type { CadastroDto } from './dto/cadastro.dto';
import type { RespostaUsuarioDto } from './dto/resposta-usuario.dto';
import { paraRespostaUsuario } from './dto/resposta-usuario.dto';
import type { RepositorioSessoes } from './portas/repositorio-sessoes';
import { REPOSITORIO_SESSOES } from './portas/repositorio-sessoes';
import type { RepositorioUsuarios } from './portas/repositorio-usuarios';
import { REPOSITORIO_USUARIOS } from './portas/repositorio-usuarios';
import { ServicoTokens } from './servico-tokens';

export interface ResultadoCadastro {
  readonly usuario: RespostaUsuarioDto;
  readonly accessToken: string;
  readonly refreshToken: string;
}

@Injectable()
export class ServicoCadastro {
  constructor(
    @Inject(REPOSITORIO_USUARIOS)
    private readonly repositorioUsuarios: RepositorioUsuarios,
    @Inject(REPOSITORIO_SESSOES)
    private readonly repositorioSessoes: RepositorioSessoes,
    private readonly servicoTokens: ServicoTokens,
  ) {}

  async cadastrar(dto: CadastroDto): Promise<ResultadoCadastro> {
    const senhaHash = await hash(dto.senha, CUSTO_BCRYPT);
    let usuario: UsuarioModel;
    try {
      usuario = await this.repositorioUsuarios.criar({
        nome: dto.nome,
        email: dto.email,
        senha_hash: senhaHash,
      });
    } catch (erro) {
      if (erro instanceof UniqueConstraintError) {
        throw new ExcecaoNegocio(
          CODIGOS_ERRO.EMAIL_EM_USO,
          HttpStatus.CONFLICT,
        );
      }
      throw erro;
    }

    const refresh = this.servicoTokens.gerarRefreshToken();
    await this.repositorioSessoes.criar({
      usuario_id: usuario.id,
      refresh_token_hash: refresh.hash,
      expira_em: refresh.expiraEm,
    });

    return {
      usuario: paraRespostaUsuario(usuario),
      accessToken: this.servicoTokens.gerarAccessToken(usuario.id),
      refreshToken: refresh.token,
    };
  }
}
