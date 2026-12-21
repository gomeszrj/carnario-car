import type { Papel } from './types';
/** Quem pode o quê. Toda ação do servidor confere esta tabela; esconder o botão é só conforto. */
export const PAPEIS: Record<Papel, string> = { admin: 'Administrador', gestor: 'Gestor', vendedor: 'Vendedor', editor: 'Editor' };
export type Poder = 'estoque' | 'situacao' | 'aluguel' | 'pedidos' | 'pedidos_todos' | 'exportar' | 'relatorios' | 'conteudo' | 'ajustes' | 'equipe' | 'apagar';
const T: Record<Papel, Poder[]> = {
  admin: ['estoque', 'situacao', 'aluguel', 'pedidos', 'pedidos_todos', 'exportar', 'relatorios', 'conteudo', 'ajustes', 'equipe', 'apagar'],
  gestor: ['estoque', 'situacao', 'aluguel', 'pedidos', 'pedidos_todos', 'exportar', 'relatorios', 'conteudo'],
  vendedor: ['situacao', 'pedidos'], editor: ['estoque', 'conteudo'] };
export const pode = (p: Papel, x: Poder) => T[p].includes(x);
export const RESUMO: Record<Papel, string> = { admin: 'faz tudo, inclusive equipe e contatos', gestor: 'estoque, aluguel, atendimento, relatórios e textos', vendedor: 'atende os próprios pedidos e os que estão sem responsável, e muda a situação dos carros', editor: 'cuida de anúncios e textos, sem ver dados de clientes' };
