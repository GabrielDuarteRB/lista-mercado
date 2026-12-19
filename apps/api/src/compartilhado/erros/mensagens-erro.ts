import type { CodigoErro } from './codigos-erro';

export const MENSAGENS_ERRO: Readonly<Record<CodigoErro, string>> = {
  ERRO_INTERNO: 'Erro interno do servidor.',
  REQUISICAO_INVALIDA: 'Requisição inválida.',
  ERRO_VALIDACAO: 'Dados inválidos.',
  NAO_AUTENTICADO: 'Autenticação necessária.',
  SEM_PERMISSAO: 'Você não tem permissão para esta ação.',
  NAO_ENCONTRADO: 'Recurso não encontrado.',
  CONFLITO: 'Conflito ao processar a requisição.',
  BANCO_INACESSIVEL: 'Banco de dados indisponível.',
  CREDENCIAIS_INVALIDAS: 'E-mail ou senha inválidos.',
  EMAIL_EM_USO: 'Este e-mail já está em uso.',
  SESSAO_EXPIRADA: 'Sessão expirada. Faça login novamente.',
  LIMITE_TENTATIVAS: 'Muitas tentativas. Aguarde um momento e tente novamente.',
};
