import { go } from '@/lib/format';
export default function N() { return <main className="faixa" style={{ minHeight: '100svh', display: 'grid', alignContent: 'center' }}><h1 className="gde">Esta página não existe</h1><p style={{ margin: '20px 0 28px', fontSize: 20 }}>O carro pode ter sido vendido ou o endereço mudou.</p><p><a className="bt" href={go('/estoque')}>Ver o estoque</a></p></main>; }
