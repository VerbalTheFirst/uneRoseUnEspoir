import { site } from '../data/site';

/** Links shared by the header and the footer. */
export const mainLinks = [
  { label: 'Notre secteur', href: '/secteurs' },
  { label: 'L’opération', href: '/action' },
  { label: 'Le parcours', href: '/parcours' },
  { label: 'Actualités', href: '/actualites' },
  { label: 'Nous rejoindre', href: '/rejoindre' },
  { label: 'Partenaires', href: '/partenaires' },
  { label: 'Galerie', href: '/galeries' },
  { label: 'Contact', href: '/contact' },
];

export const participateLinks = [
  { label: 'Venir au point de collecte', href: '/parcours' },
  { label: 'Devenir bénévole', href: '/rejoindre' },
  { label: 'Rouler avec nous', href: '/rejoindre#rouler' },
  { label: 'Devenir partenaire', href: '/partenaires' },
  { label: 'Espace presse', href: '/contact#presse' },
];

/** Social networks and email: only the ones filled in data/site.ts. */
export const socialLinks = [
  { label: 'Facebook', href: site.social.facebook },
  { label: 'Instagram', href: site.social.instagram },
  {
    label: site.contact.email,
    href: site.contact.email && `mailto:${site.contact.email}`,
  },
].filter((link) => link.href);
