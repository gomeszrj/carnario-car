export type Photo = { id?: string; kind: 'foto'; url: string; small: string; focus?: number; width: number; height: number };
export type Vehicle = { id: string; slug: string; brand: string; name: string; version: string | null; year: number; model_year: string | null; price: number; promo_price: number | null; fuel: string | null; gear: string | null; km: number | null; options: string | null; note: string | null; entry: number | null; category: string; status: 'ativo' | 'vendido' | 'oculto'; featured: boolean; position: number; updated_at?: string; photos: Photo[] };
export type Rental = { id: string; name: string; year: number; info: string; tiers: { deposit: number; week: number }[]; active: boolean; position: number };
export type Faq = { id: string; question: string; answer: string; active: boolean; position: number };
export type Testimonial = { id: string; author: string; text: string; source: string; active: boolean; position: number };
export type Settings = {
  home: { chamada?:string; destaque?:string; frase?:string; abertura?:string; campanha?:string; tituloEstoque?:string; tituloAluguel?:string; textoAluguel?:string; title: string; subtitle: string; banner: string; bannerLink: string }; about: { title: string; text: string };
  contact: { whatsapp: string; phone: string; email: string; instagram: string; street: string; district: string; city: string; state: string; week: string; saturday: string; sunday: string };
  seo: { title: string; description: string }; analytics: { ga4: string; gtm: string; pixel: string } };
