export type Photo = { id?: string; kind: 'foto' | 'giro'; url: string; small: string; focus?: number; alt?: string | null; width: number; height: number };
export type Payment = { kind: 'promissoria' | 'financiamento'; entry_cents: number | null; entry_rule: 'minimo' | 'sugestao' | 'fixa' | 'a_confirmar'; note?: string | null };
export type StatusVeiculo = 'rascunho' | 'disponivel' | 'reservado' | 'vendido' | 'arquivado';
export type Vehicle = { id: string; slug: string; brand: string; name: string; version: string | null; year: number; model_year: string | null; price_cents: number; promo_cents: number | null; fuel: string | null; gear: string | null; km: number | null; color?: string | null; engine?: string | null; options: string | null; note: string | null; description?: string | null; condition?: string | null; documents?: string | null; warranty?: string | null; category: string; status: StatusVeiculo; featured: boolean; position: number; reviewed_at?: string | null; published_at?: string | null; updated_at?: string; photos: Photo[]; payments: Payment[] };
export type StatusAluguel = 'disponivel' | 'reservado' | 'manutencao' | 'indisponivel' | 'oculto';
export type Rental = { id: string; name: string; year: number; info: string; tiers: { deposit: number; week: number }[]; status: StatusAluguel; photo?: string | null; prices_reviewed_at?: string | null; position: number };
export type Faq = { id: string; question: string; answer: string; category: string; active: boolean; position: number };
export type Testimonial = { id: string; author: string; text: string; source: string; active: boolean; position: number };
export type Settings = {
  home: { title: string; subtitle: string; banner: string; bannerLink: string; loading: string }; about: { title: string; text: string };
  contact: { whatsapp: string; phone: string; email: string; instagram: string; street: string; district: string; city: string; state: string; week: string; saturday: string; sunday: string; holidays: string };
  sales: { freeOffer: boolean; warranty: string }; rental: Record<'documentos' | 'prazo' | 'quilometragem' | 'devolucao' | 'cancelamento' | 'manutencao' | 'seguro', string>; sections: { order: string[] };
  seo: { title: string; description: string }; analytics: { ga4: string; gtm: string; pixel: string } };
export type Papel = 'admin' | 'gestor' | 'vendedor' | 'editor';
