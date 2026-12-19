import { Module } from '@nestjs/common';
import { RepositorioSaudeSequelize } from './adaptadores/repositorio-saude-sequelize';
import { REPOSITORIO_SAUDE } from './portas/repositorio-saude';
import { SaudeController } from './saude.controller';
import { SaudeService } from './saude.service';

@Module({
  controllers: [SaudeController],
  providers: [
    SaudeService,
    { provide: REPOSITORIO_SAUDE, useClass: RepositorioSaudeSequelize },
  ],
})
export class SaudeModule {}
