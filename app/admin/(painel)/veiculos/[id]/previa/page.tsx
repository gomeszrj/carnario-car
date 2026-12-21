import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Anuncio } from '@/components/Anuncio';
import { requireUser } from '@/lib/auth';
import { getSettings, umVeiculo } from '@/lib/data';
import { SITUACAO } from '@/lib/format';
import { pode } from '@/lib/papeis';
export default async function P({ params }: { params: Promise<{ id: string }> }) { const u = await requireUser('estoque', 'situacao'), { id } = await params, v = await umVeiculo(id); if (!v) notFound(); return <div className="prev"><p className="av">Prévia ({SITUACAO[v.status].toLowerCase()}). Só a equipe vê esta página. <Link href={pode(u.role, 'estoque') ? '/admin/veiculos/' + id : '/admin/veiculos'}>Voltar</Link></p><Anuncio v={{ ...v, status: v.status === 'rascunho' ? 'disponivel' : v.status }} outros={[]} s={await getSettings()} previa /></div>; }
