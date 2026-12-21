import { notFound } from 'next/navigation';
import { Ficha } from '@/components/Ficha';
import { requireUser } from '@/lib/auth';
import { getSettings, getVehicles } from '@/lib/data';
export default async function P({ params }: { params: Promise<{ id: string }> }) { await requireUser(); const { id } = await params, v = (await getVehicles(true)).find(x => x.id === id); if (!v) notFound(); return <><p className="av">Prévia: só a equipe vê esta página. <a href={'/admin/veiculos/' + id}>Voltar para a edição</a></p><Ficha v={v} outros={[]} whats={(await getSettings()).contact.whatsapp} /></>; }
