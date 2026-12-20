import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { compare } from 'bcryptjs';
import { CODIGOS_ERRO } from '../compartilhado/erros/codigos-erro';
import { ExcecaoNegocio } from '../compartilhado/erros/excecao-negocio';
import type { UsuarioModel } from '../usuarios/usuario.model';
import type { RespostaUsuarioDto } from './dto/resposta-usuario.dto';
import type { LoginDto } from './dto/login.dto';
import type { RepositorioUsuarios } from './portas/repositorio-usuarios';
import { REPOSITORIO_USUARIOS } from './portas/repositorio-usuarios';
import type { RepositorioCadastro } from './portas/repositorio-cadastro';
import { REPOSITORIO_CADASTRO } from './portas/repositorio-cadastro';
import { ServicoTokens } from './servico-tokens';

export interface ResultadoSessao {
  readonly usuario: RespostaUsuarioDto;
  readonly accessToken: string;
  readonly refreshToken: string;
}

@Injectable()
export class ServicoLogin {
  constructor(
    @Inject(REPOSITORIO_USUARIOS)
    private readonly repositorioUsuarios: RepositorioUsuarios,
    @Inject(REPOSITORIO_CADASTRO)
    private readonly repositorioCadastro: RepositorioCadastro,
    private readonly servicoTokens: ServicoTokens,
  ) {}

  async entrar(dto: LoginDto): Promise<ResultadoSessao> {
    const usuario = await this.repositorioUsuarios.buscarPorEmail(dto.email);
    if (usuario === null) {
      throw new ExcecaoNegocio(
        CODIGOS_ERRO.CREDENCIAIS_INVALIDAS,
        HttpStatus.UNAUTHORIZED,
      );
    }
    const senhaValida = await compare(dto.senha, usuario.senha_hash);
    if (!senhaValida) {
      throw new ExcecaoNegocio(
        CODIGOS_ERRO.CREDENCIAIS_INVALIDAS,
        HttpStatus.UNAUTHORIZED,
      );
    }
    return this.criarSessao(usuario);
  }

  private async criarSessao(usuario: UsuarioModel): Promise<ResultadoSessao> {
    const refresh = this.servicoTokens.gerarRefreshToken();
    await this.repositorioCadastro.criarSessaoParaUsuario({
      usuario_id: usuario.id,
      refresh_token_hash: refresh.hash,
      expira_em: refresh.expiraEm,
    });
    return {
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
      },
      accessToken: this.servicoTokens.gerarAccessToken(usuario.id),
      refreshToken: refresh.token,
    };
  }
}
