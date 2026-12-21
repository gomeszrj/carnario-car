import Link from 'next/link';
export const metadata = { title: 'Página não encontrada', robots: { index: false } };
export default function N() { return <main className="c erro"><h1>Esta página não existe</h1><p className="sob">O carro pode ter sido vendido ou o endereço mudou.</p><div className="bts"><Link className="bt" href="/estoque">Ver o estoque</Link><Link className="bt v" href="/">Ir para o início</Link></div></main>; }
