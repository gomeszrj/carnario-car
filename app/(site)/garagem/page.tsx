import { Garagem } from '@/components/Garagem';
import { getVehicles } from '@/lib/data';
export const metadata = {title:'Minha garagem',robots:{index:false}};
export const revalidate=300;
export default async function Pagina(){
 const carros=(await getVehicles()).filter(v=>v.status==='ativo');
 return <><header className="cab c"><h1>Minha garagem</h1><p>Suas escolhas ficam salvas neste navegador.</p></header><Garagem carros={carros}/></>
}
