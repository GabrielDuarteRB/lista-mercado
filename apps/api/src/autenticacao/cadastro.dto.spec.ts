import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { CadastroDto, TAMANHO_MAXIMO_NOME } from './dto/cadastro.dto';

function agruparMensagens(dto: CadastroDto): Record<string, string[]> {
  const campos: Record<string, string[]> = {};
  for (const erro of validateSync(dto)) {
    campos[erro.property] = Object.values(erro.constraints ?? {});
  }
  return campos;
}

function validar(dados: Record<string, unknown>): Record<string, string[]> {
  return agruparMensagens(plainToInstance(CadastroDto, dados));
}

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

  it('aceita nome com o tamanho máximo da coluna', () => {
    const dto = plainToInstance(CadastroDto, {
      nome: 'a'.repeat(TAMANHO_MAXIMO_NOME),
      email: 'ana@teste.com',
      senha: 'senha123',
    });
    expect(validateSync(dto)).toHaveLength(0);
  });

  it('retorna apenas a mensagem obrigatória para nome omitido', () => {
    const campos = validar({ email: 'ana@teste.com', senha: 'senha123' });
    expect(campos.nome).toEqual(['Informe o nome']);
  });

  it('retorna apenas a mensagem obrigatória para nome vazio', () => {
    const campos = validar({
      nome: '   ',
      email: 'ana@teste.com',
      senha: 'senha123',
    });
    expect(campos.nome).toEqual(['Informe o nome']);
  });

  it('retorna apenas a mensagem obrigatória para nome vazio direto', () => {
    const campos = validar({
      nome: '',
      email: 'ana@teste.com',
      senha: 'senha123',
    });
    expect(campos.nome).toEqual(['Informe o nome']);
  });

  it('rejeita nome acima do tamanho máximo com a mensagem do limite', () => {
    const campos = validar({
      nome: 'a'.repeat(TAMANHO_MAXIMO_NOME + 1),
      email: 'ana@teste.com',
      senha: 'senha123',
    });
    expect(campos.nome).toEqual(['O nome deve ter no máximo 120 caracteres']);
  });

  it('rejeita campos vazios com mensagens em PT-BR', () => {
    const campos = validar({});
    expect(Object.keys(campos).sort()).toEqual(['email', 'nome', 'senha']);
    expect(campos.nome).toEqual(['Informe o nome']);
    expect(campos.email).toContain('Informe um e-mail válido');
    expect(campos.senha).toContain('A senha deve ter no mínimo 6 caracteres');
  });

  it('rejeita senha curta com a regra no campo senha', () => {
    const campos = validar({
      nome: 'Ana',
      email: 'ana@teste.com',
      senha: '123',
    });
    expect(campos.senha).toContain('A senha deve ter no mínimo 6 caracteres');
  });

  it('rejeita e-mail com formato inválido', () => {
    const campos = validar({
      nome: 'Ana',
      email: 'nao-e-um-email',
      senha: 'senha123',
    });
    expect(campos.email).toContain('Informe um e-mail válido');
  });
});
