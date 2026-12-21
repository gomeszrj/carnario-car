export const TIPO: Record<string, string> = { compra: 'Proposta de compra', visita: 'Visita', aluguel: 'Aluguel', venda: 'Avaliação de usado', contato: 'Mensagem' };
export const ETAPAS = [['novo', 'Novo'], ['triagem', 'Triagem'], ['atendimento', 'Em atendimento'], ['negociacao', 'Negociação'], ['agendado', 'Agendado'], ['ganho', 'Concluído com sucesso'], ['perdido', 'Não convertido']] as const;
export const etapa = (s: string) => ETAPAS.find(e => e[0] === s)?.[1] ?? s;
export const CANAL: Record<string, string> = { site: 'Site', whatsapp: 'WhatsApp', telefone: 'Telefone', loja: 'Na loja', instagram: 'Instagram', outro: 'Outro' };
export const MODALIDADE: Record<string, string> = { avista: 'À vista', promissoria: 'Promissória', financiamento: 'Financiamento', livre: 'Proposta livre' };
/** Versão do aviso de privacidade aceito em cada pedido. Mude ao alterar a política. */
export const AVISO = '2026-12-21';
