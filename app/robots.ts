import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/format';
export default (): MetadataRoute.Robots => ({ rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/'] }, sitemap: SITE + '/sitemap.xml' });
