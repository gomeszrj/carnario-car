import type { Metadata, Viewport } from 'next';
import './globals.css';
import { getSettings } from '@/lib/data';
import { asset, SITE } from '@/lib/format';
export const viewport: Viewport = { themeColor: '#0a0a0a', width: 'device-width', initialScale: 1 };
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getSettings();
  return { metadataBase: new URL(SITE), title: { default: seo.title, template: '%s | Canário Car' }, description: seo.description, applicationName: 'Canário Car', formatDetection: { telephone: false },
    openGraph: { type: 'website', locale: 'pt_BR', siteName: 'Canário Car', title: seo.title, description: seo.description, images: [{ url: '/compartilhar.jpg', width: 1200, height: 630, alt: 'Canário Car, seminovos em São Gonçalo' }] }, twitter: { card: 'summary_large_image' },
    icons: { icon: [{ url: asset('/icone.svg'), type: 'image/svg+xml' }], apple: asset('/icone-180.png') } };
}
export default function Raiz({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR"><head><link rel="preload" href={asset('/fonts/archivo.woff2')} as="font" type="font/woff2" crossOrigin="anonymous" /></head><body>{children}</body></html>;
}
