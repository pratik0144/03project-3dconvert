export const SITE_URL = 'https://3dmodelfileconverter.com';
export const SITE_NAME = '3D Model File Converter';
export const SITE_SHORT_NAME = '3D Converter';
export const CONTACT_EMAIL = 'hello@3dmodelfileconverter.com';
export const OG_IMAGE_URL = `${SITE_URL}/og-image.png`;
export const LOGO_URL = `${SITE_URL}/web-app-manifest-512x512.png`;

export const WEBSITE_ID = `${SITE_URL}/#website`;
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBAPP_ID = `${SITE_URL}/#webapp`;

/**
 * Resolves a canonical URL matching @astrojs/sitemap (`trailingSlash: 'never'`).
 * Root resolves to `https://3dmodelfileconverter.com/`; subpages have no trailing slash.
 */
export function resolveCanonicalUrl(canonicalPath = ''): string {
  const cleaned = canonicalPath.replace(/^\/+|\/+$/g, '');
  return cleaned ? `${SITE_URL}/${cleaned}` : `${SITE_URL}/`;
}

export function buildBreadcrumbSchema(items: Array<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: resolveCanonicalUrl(item.path),
    })),
  };
}

export function buildWebPageSchema({
  type = 'WebPage',
  name,
  description,
  canonicalPath,
  dateModified,
  aboutApp = false,
  includeContactPoint = false,
}: {
  type?: 'WebPage' | 'AboutPage' | 'ContactPage';
  name: string;
  description: string;
  canonicalPath: string;
  dateModified?: string;
  aboutApp?: boolean;
  includeContactPoint?: boolean;
}) {
  const url = resolveCanonicalUrl(canonicalPath);
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': type,
    '@id': `${url}#webpage`,
    name,
    url,
    description,
    inLanguage: 'en-US',
    isPartOf: {
      '@id': WEBSITE_ID,
      '@type': 'WebSite',
      name: SITE_NAME,
      url: `${SITE_URL}/`,
    },
    publisher: {
      '@id': ORGANIZATION_ID,
      '@type': 'Organization',
      name: SITE_NAME,
      url: `${SITE_URL}/`,
    },
  };

  if (dateModified) {
    schema.dateModified = dateModified;
  }

  if (aboutApp) {
    schema.about = {
      '@id': WEBAPP_ID,
      '@type': 'WebApplication',
      name: SITE_NAME,
      url: `${SITE_URL}/`,
    };
  }

  if (includeContactPoint) {
    schema.mainEntity = {
      '@id': ORGANIZATION_ID,
      '@type': 'Organization',
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      contactPoint: {
        '@type': 'ContactPoint',
        email: CONTACT_EMAIL,
        contactType: 'customer support',
      },
    };
  }

  return schema;
}
