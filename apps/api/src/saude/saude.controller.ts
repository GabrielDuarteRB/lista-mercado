import { Controller, Get } from '@nestjs/common';
import { ROTAS_API } from '../compartilhado/constantes/constantes-api';
import type { RespostaSaudeDto } from './dto/resposta-saude.dto';
import { SaudeService } from './saude.service';

@Controller(ROTAS_API.SAUDE)
export class SaudeController {
  constructor(private readonly service: SaudeService) {}

  @Get()
  verificar(): Promise<RespostaSaudeDto> {
    return this.service.verificar();
  }
}
