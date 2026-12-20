import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { CadastroDto, TAMANHO_MAXIMO_NOME } from './dto/cadastro.dto';

describe('CadastroDto', () => {
  it('normaliza nome e e-mail (trim e minúsculas)', () => {
    const dto = plainToInstance(CadastroDto, {
      nome: '  Ana Teste  ',
      email: '  Ana@Teste.COM ',
      senha: 'senha123',
    });
    expect(dto.nome).toBe('Ana Teste');
    expect(dto.email).toBe('ana@teste.com');
  });

  it('aceita dados válidos', () => {
    const dto = plainToInstance(CadastroDto, {
      nome: 'Ana Teste',
      email: 'ana@teste.com',
      senha: 'senha123',
    });
    expect(validateSync(dto)).toHaveLength(0);
  });

  it('rejeita campos vazios com mensagens em PT-BR', () => {
    const dto = plainToInstance(CadastroDto, {});
    const mensagens = agruparMensagens(dto);
    expect(mensagens).toContain('Informe o nome');
    expect(mensagens).toContain('Informe um e-mail válido');
    expect(mensagens).toContain('A senha deve ter no mínimo 6 caracteres');
  });

  it('rejeita senha curta com a regra no campo senha', () => {
    const dto = plainToInstance(CadastroDto, {
      nome: 'Ana',
      email: 'ana@teste.com',
      senha: '123',
    });
    const mensagens = agruparMensagens(dto);
    expect(mensagens).toContain('A senha deve ter no mínimo 6 caracteres');
  });

  it('rejeita nome acima do tamanho máximo da coluna', () => {
    const dto = plainToInstance(CadastroDto, {
      nome: 'a'.repeat(TAMANHO_MAXIMO_NOME + 1),
      email: 'ana@teste.com',
      senha: 'senha123',
    });
    const mensagens = agruparMensagens(dto);
    expect(mensagens).toContain('O nome deve ter no máximo 120 caracteres');
  });

  it('rejeita e-mail com formato inválido', () => {
    const dto = plainToInstance(CadastroDto, {
      nome: 'Ana',
      email: 'nao-e-um-email',
      senha: 'senha123',
    });
    const mensagens = agruparMensagens(dto);
    expect(mensagens).toContain('Informe um e-mail válido');
  });
});

function agruparMensagens(dto: CadastroDto): string[] {
  return validateSync(dto).flatMap((erro) =>
    Object.values(erro.constraints ?? {}),
  );
}
