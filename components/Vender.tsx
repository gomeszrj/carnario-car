'use client';
import { Pedido } from './Pedido';
const C = [['marca', 'Marca'], ['modelo', 'Modelo'], ['ano', 'Ano'], ['km', 'Quilometragem'], ['obs', 'Detalhes']] as const;
export function Vender({ whats }: { whats: string }) {
  const d = (f: FormData) => Object.fromEntries(C.map(([k]) => [k, String(f.get(k) || '').trim()]).filter(x => x[1]));
  return <Pedido kind="venda" whats={whats} botao="Pedir avaliação" detalhes={d} mensagem={f => `Olá! Sou ${f.get('name')} e quero vender meu carro.\n` + C.filter(([k]) => f.get(k)).map(([k, n]) => `${n}: ${f.get(k)}`).join('\n')}>
    <label>Marca<input className="cp" name="marca" required maxLength={40} /></label><label>Modelo<input className="cp" name="modelo" required maxLength={60} /></label><label>Ano<input className="cp" name="ano" required inputMode="numeric" maxLength={9} /></label><label>Quilometragem<input className="cp" name="km" inputMode="numeric" maxLength={10} /></label>
    <label className="w">Estado do carro, opcionais e valor que você quer<textarea className="cp" name="obs" maxLength={800} /></label></Pedido>;
}
export function Contato({ whats }: { whats: string }) {
  return <Pedido kind="contato" whats={whats} botao="Enviar mensagem" detalhes={f => ({ mensagem: String(f.get('msg') || '') })} mensagem={f => `Olá! Sou ${f.get('name')}. ${f.get('msg')}`}><label className="w">Mensagem<textarea className="cp" name="msg" required maxLength={1000} /></label></Pedido>;
}
