const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.puravox.tech'

export function GlobalJsonLd() {
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'Puravox Enterprise',
        alternateName: ['Puravox'],
        url: SITE_URL,
        slogan: 'Software that grows your Business',
        description:
          'Puravox Enterprise (Puravox) is an Indian MSME software and AI systems engineering studio founded by Mohammed Shafee V, specializing in full-stack web engineering, multi-tenant SaaS, AI automation, and backend/database architecture.',
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_URL}/icon-192x192.png`,
          width: 192,
          height: 192,
        },
        email: 'puravoxceo@gmail.com',
        telephone: '+91 79049 89997',
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'No. 105 Jameelabad 3rd St.',
          addressLocality: 'Melvisharam',
          addressRegion: 'Tamil Nadu',
          postalCode: '632509',
          addressCountry: 'IN',
        },
        founder: {
          '@type': 'Person',
          '@id': `${SITE_URL}/#founder`,
          name: 'Mohammed Shafee V',
          jobTitle: 'Founder & CEO',
          url: 'https://shafee-portfolio.vercel.app',
          worksFor: {
            '@id': `${SITE_URL}/#organization`,
          },
        },
        sameAs: [
          'https://github.com/Puravox-Enterprise',
          'https://shafee-portfolio.vercel.app',
          'https://www.instagram.com/puravox_enterprise/',
          'https://www.linkedin.com/in/mohammed-shafee-v-827a9a41a/',
        ],
        contactPoint: [
          {
            '@type': 'ContactPoint',
            contactType: 'sales',
            email: 'puravoxceo@gmail.com',
            telephone: '+91 79049 89997',
            areaServed: 'Worldwide',
            availableLanguage: ['English', 'Tamil'],
          },
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: 'Puravox Enterprise',
        alternateName: 'Puravox',
        publisher: {
          '@id': `${SITE_URL}/#organization`,
        },
        inLanguage: 'en',
      },
    ],
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
    />
  )
}

export function ServicesJsonLd() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${SITE_URL}/services#service`,
    name: 'Puravox Enterprise Engineering Services',
    url: `${SITE_URL}/services`,
    provider: {
      '@id': `${SITE_URL}/#organization`,
    },
    areaServed: 'Worldwide',
    serviceType: [
      'Full-Stack Web Engineering',
      'Multi-Tenant SaaS Architecture',
      'AI Automation & Agentic Pipelines',
      'Backend & Database Architecture',
    ],
    telephone: '+91 79049 89997',
    email: 'puravoxceo@gmail.com',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'No. 105 Jameelabad 3rd St.',
      addressLocality: 'Melvisharam',
      addressRegion: 'Tamil Nadu',
      postalCode: '632509',
      addressCountry: 'IN',
    },
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

export function ProductsJsonLd() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Zufex AI',
    url: 'https://zufex.vercel.app',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    creator: {
      '@id': `${SITE_URL}/#organization`,
    },
    publisher: {
      '@id': `${SITE_URL}/#organization`,
    },
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}
