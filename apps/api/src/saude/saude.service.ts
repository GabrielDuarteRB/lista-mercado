import { HttpStatus, Inject, Injectable, Logger } from '@nestjs/common';
import { CODIGOS_ERRO } from '../compartilhado/erros/codigos-erro';
import { ExcecaoNegocio } from '../compartilhado/erros/excecao-negocio';
import type { RespostaSaudeDto } from './dto/resposta-saude.dto';
import { respostaSaudeOk } from './dto/resposta-saude.dto';
import type { RepositorioSaude } from './portas/repositorio-saude';
import { REPOSITORIO_SAUDE } from './portas/repositorio-saude';

@Injectable()
export class SaudeService {
  private readonly logger = new Logger(SaudeService.name);

  constructor(
    @Inject(REPOSITORIO_SAUDE)
    private readonly repositorio: RepositorioSaude,
  ) {}

  async verificar(): Promise<RespostaSaudeDto> {
    try {
      const latenciaMs = await this.repositorio.medirLatenciaBanco();
      return respostaSaudeOk(latenciaMs);
    } catch (erro) {
      const detalhe = erro instanceof Error ? erro.message : String(erro);
      this.logger.warn(`Falha ao verificar o banco de dados: ${detalhe}`);
      throw new ExcecaoNegocio(
        CODIGOS_ERRO.BANCO_INACESSIVEL,
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }
}
