import type { RespostaSaudeDto } from './dto/resposta-saude.dto';
import { respostaSaudeOk } from './dto/resposta-saude.dto';
import type { SaudeService } from './saude.service';
import { SaudeController } from './saude.controller';

describe('SaudeController', () => {
  it('delega a verificação para o serviço', async () => {
    const esperado = respostaSaudeOk(7);
    const servico = { verificar: jest.fn().mockResolvedValue(esperado) };
    const controller = new SaudeController(servico as unknown as SaudeService);
    const resposta: RespostaSaudeDto = await controller.verificar();
    expect(resposta).toBe(esperado);
    expect(servico.verificar).toHaveBeenCalledTimes(1);
  });
});
