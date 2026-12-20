import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { hash } from 'bcryptjs';
import { UniqueConstraintError } from 'sequelize';
import { CODIGOS_ERRO } from '../compartilhado/erros/codigos-erro';
import { ExcecaoNegocio } from '../compartilhado/erros/excecao-negocio';
import { CUSTO_BCRYPT } from './constantes-autenticacao';
import type { CadastroDto } from './dto/cadastro.dto';
import type { RespostaUsuarioDto } from './dto/resposta-usuario.dto';
import { paraRespostaUsuario } from './dto/resposta-usuario.dto';
import type {
  DadosNovoUsuario,
  DadosSessaoCadastro,
  RepositorioCadastro,
} from './portas/repositorio-cadastro';
import { REPOSITORIO_CADASTRO } from './portas/repositorio-cadastro';
import { ServicoTokens } from './servico-tokens';

export interface ResultadoCadastro {
  readonly usuario: RespostaUsuarioDto;
  readonly accessToken: string;
  readonly refreshToken: string;
}

@Injectable()
export class ServicoCadastro {
  constructor(
    @Inject(REPOSITORIO_CADASTRO)
    private readonly repositorioCadastro: RepositorioCadastro,
    private readonly servicoTokens: ServicoTokens,
  ) {}

  async cadastrar(dto: CadastroDto): Promise<ResultadoCadastro> {
    const senhaHash = await hash(dto.senha, CUSTO_BCRYPT);
    const refresh = this.servicoTokens.gerarRefreshToken();
    const dadosUsuario: DadosNovoUsuario = {
      nome: dto.nome,
      email: dto.email,
      senha_hash: senhaHash,
    };
    const dadosSessao: DadosSessaoCadastro = {
      refresh_token_hash: refresh.hash,
      expira_em: refresh.expiraEm,
    };

    try {
      const conta = await this.repositorioCadastro.criarContaComSessao(
        dadosUsuario,
        dadosSessao,
      );
      return {
        usuario: paraRespostaUsuario(conta.usuario),
        accessToken: this.servicoTokens.gerarAccessToken(conta.usuario.id),
        refreshToken: refresh.token,
      };
    } catch (erro) {
      if (erro instanceof UniqueConstraintError && violaEmailUnico(erro)) {
        throw new ExcecaoNegocio(
          CODIGOS_ERRO.EMAIL_EM_USO,
          HttpStatus.CONFLICT,
        );
      }
      throw erro;
    }
  }
}

function violaEmailUnico(erro: UniqueConstraintError): boolean {
  return erro.errors.some((item) => item.path === 'email');
}
