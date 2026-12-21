import type { NextConfig } from 'next';
const csp = [
  "default-src 'self'", "base-uri 'self'", "object-src 'none'", "frame-ancestors 'none'", "form-action 'self'",
  // 'unsafe-inline' é exigido pelos dados que o Next.js embute nas páginas estáticas
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''} https://www.googletagmanager.com https://connect.facebook.net`,
  "style-src 'self' 'unsafe-inline'", "font-src 'self'", "img-src 'self' data: blob: https://www.google-analytics.com https://www.googletagmanager.com https://www.facebook.com",
  "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://www.facebook.com", "worker-src 'self' blob:"
].join('; ');
const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL, endereco = process.env.NEXT_PUBLIC_SITE_URL || (prod ? 'https://' + prod : '');
const homolog = process.env.HOMOLOG === '1';
const config: NextConfig = {
  poweredByHeader: false, reactStrictMode: true, images: { unoptimized: true }, ...(endereco ? { env: { NEXT_PUBLIC_SITE_URL: endereco } } : {}),
  ...(homolog ? { assetPrefix: '.', distDir: '.next-homolog' } : {}),
  experimental: { serverActions: { bodySizeLimit: '12mb' }, inlineCss: !homolog },
  async headers() {
    return [
      { source: '/:path*', headers: [
        { key: 'Content-Security-Policy', value: csp }, { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
        { key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'X-Frame-Options', value: 'DENY' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' }, { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' } ] },
      { source: '/:dir(foto|fonts)/:file*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }, { key: 'Cache-Control', value: 'no-store' }] }
    ];
  },
  async redirects() {
    // endereços do site antigo (Wix)
    const slug: Record<string, string> = { 'saveiro-1-6-1999': 'saveiro-1999', 'fiesta-1-6-2013': 'fiesta-2013', 'palio-fire-1-0-8v-2016': 'palio-2016', 'celta-1-0-8v-2015': 'celta-2015', 'pajero-2-0-16v-2006': 'pajero-2006', 'ford-ka-1-5-2019': 'ka-2019', 'meriva-joy-1-8-2007': 'meriva-2007', 'fazer-250-2006': 'fazer-2006', 'clio-1-0-16v-2015': 'clio-2015', 'uno-1-0-2018': 'uno-2018', 'cruise-1-8-16v-2013': 'cruze-2013', 'audi-a3-1-8-2003': 'a3-2003', 'siena-fire-1-4-flex-2014': 'siena-2014', 'lancer-2-0-cvt-2017': 'lancer-2017', 'pt-cruz-c-2008': 'ptcruiser-2008', 'corolla-xei-1-8-vvt-2005': 'corolla-2005', 'fusca-1300-l-1977': 'fusca-1977', 'hb20-10-2014': 'hb20-2014', 'logan-16-2013': 'logan-2013', 'gol-10-2011': 'gol-2011', 'logan-10-2019': 'logan-2019', 'pajero-4x4-2004': 'pajero-2004', 'onix-10-2023': 'onix-2023', 'i30-20-2010': 'i30-2010' };
    const r = (source: string, destination: string) => ({ source, destination, permanent: true });
    return [
      ...Object.entries(slug).flatMap(([a, b]) => [r(`/product-page/${a}`, `/veiculo/${b}`), r(`/canario-car-1/product-page/${a}`, `/veiculo/${b}`)]),
      r('/product-page/gol-10-2009', '/estoque'), r('/product-page/:slug', '/veiculo/:slug'), r('/canario-car-1/product-page/:slug', '/veiculo/:slug'),
      r('/services-4', '/aluguel'), r('/shop', '/estoque'), r('/canario-car-1', '/'), r('/canario-car-1/services-4', '/aluguel'), r('/canario-car-1/:page(vender-meu-carro|sobre)', '/:page')
    ];
  }
};
export default config;
