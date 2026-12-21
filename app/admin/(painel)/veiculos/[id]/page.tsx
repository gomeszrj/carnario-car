import { notFound } from 'next/navigation';
import { Apagar, Form } from '@/components/adm';
import { Botao, C } from '@/components/adm-base';
import { EnviarFotos } from '@/components/EnviarFotos';
import { enviarFotos, excluirFoto, excluirVeiculo, fotoPrincipal, salvarVeiculo } from '@/lib/acoes';
import { requireUser } from '@/lib/auth';
import { getVehicles } from '@/lib/data';
import { CATEGORIES, model } from '@/lib/format';
export default async function P({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ novo?: string }> }) {
  await requireUser(); const { id } = await params, novo = id === 'novo', v = novo ? null : (await getVehicles(true)).find(x => x.id === id); if (!novo && !v) notFound();
  return <><div className="topa"><div><h1>{v ? model(v) : 'Novo veículo'}</h1><p className="sub">{v ? `Endereço no site: /veiculo/${v.slug}` : 'Salve os dados e envie as fotos em seguida.'}</p></div>{v && <a className="bt v" href={`/admin/veiculos/${v.id}/previa`}>Pré-visualizar</a>}</div>
    {(await searchParams).novo && <p className="av bom">Veículo criado. Agora envie as fotos.</p>}
    <Form acao={salvarVeiculo}>{v && <input type="hidden" name="id" value={v.id} />}<C n="brand" r="Marca" v={v?.brand} required /><C n="name" r="Modelo" v={v?.name} required /><C n="version" r="Versão" v={v?.version} placeholder="1.0 16v" /><C n="year" r="Ano" v={v?.year} required inputMode="numeric" /><C n="model_year" r="Ano fabricação/modelo" v={v?.model_year} placeholder="2014/2015" /><label>Tipo<select className="cp" name="category" defaultValue={v?.category}>{CATEGORIES.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
      <C n="price" r="Preço (R$)" v={v?.price} required inputMode="numeric" /><C n="promo_price" r="Preço promocional (R$)" v={v?.promo_price} inputMode="numeric" /><C n="entry" r="Entrada na promissória (R$)" v={v?.entry} inputMode="numeric" /><C n="fuel" r="Combustível" v={v?.fuel} placeholder="Flex + GNV" /><C n="gear" r="Câmbio" v={v?.gear} placeholder="Manual" /><C n="km" r="Quilometragem" v={v?.km} inputMode="numeric" /><C n="options" r="Opcionais" v={v?.options} className="m" /><label>Situação<select className="cp" name="status" defaultValue={v?.status ?? 'oculto'}><option value="ativo">No site</option><option value="oculto">Oculto</option><option value="vendido">Vendido</option></select></label><C n="note" r="Destaque" v={v?.note} className="w" /><label className="ck w"><input type="checkbox" name="featured" defaultChecked={v?.featured} /><span>Mostrar no passeio 3D da página inicial (entram os 9 primeiros)</span></label></Form>
    {v && <><h2>Fotos</h2>{v.photos.length > 0 && <div className="fts">{v.photos.map(p => <figure key={p.id}><img src={p.small} alt="" /><figcaption><Botao acao={fotoPrincipal} campos={{ id: p.id! }}>Principal</Botao><Apagar acao={excluirFoto} campos={{ id: p.id! }} /></figcaption></figure>)}</div>}
      <h2>Enviar fotos</h2><EnviarFotos acao={enviarFotos} id={v.id} />
      <h2>Excluir veículo</h2><p className="sub" style={{ marginBottom: 12 }}>Apaga o cadastro e as fotos enviadas. Para tirar do site sem perder nada, use Oculto ou Vendido.</p><Apagar acao={excluirVeiculo} campos={{ id: v.id }} rotulo="Excluir veículo" /></>}</>;
}
