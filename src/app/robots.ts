import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin01', '/admin01/*', '/login'],
    },
    sitemap: 'https://sarcarnico.cl/sitemap.xml',
  };
}
