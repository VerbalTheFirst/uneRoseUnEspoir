/**
 * Information reused across the editorial pages: fix it here once.
 * An empty string means "not known yet": the matching link, line or block
 * is hidden until the value is filled in.
 */
export const site = {
  edition: {
    year: 2027,
    month: 'Avril',
    when: 'dernier week-end d’avril',
    /** e.g. "samedi 24 et dimanche 25 avril, de 9 h à 18 h" */
    schedule: '',
  },

  minimumDonation: '2\u00a0€',

  /** National figures: to be confirmed with the national committee before launch. */
  nationalFigures: {
    year: 2025,
    founded: 1998,
    crews: '20\u00a0000',
    amount: '2,6\u00a0M€',
  },

  contact: {
    email: '',
    phone: '',
    postalAddress: '',
  },

  /** Full URLs. */
  social: {
    facebook: '',
    instagram: '',
  },

  /**
   * Stops of the procession, in order: the first one is the start, the last one
   * the finish. A stop without a town is hidden.
   */
  route: [
    { town: 'Munster', time: '', place: '' },
    { town: '', time: '', place: '' },
    { town: '', time: '', place: '' },
    { town: '', time: '', place: '' },
    { town: '', time: '', place: '' },
  ],

  team: [
    { role: 'Président·e', name: '' },
    { role: 'Trésorier·e', name: '' },
    { role: 'Secrétaire', name: '' },
    { role: 'Responsable motards & sécurité', name: '' },
    { role: 'Responsable communication', name: '' },
    { role: 'Responsable partenariats', name: '' },
  ],

  /** Amounts of the partnership levels, e.g. "à partir de 100 €". */
  partnerAmounts: {
    bronze: '',
    silver: '',
    gold: '',
  },

  /** Concrete uses of the funds, from the Haut-Rhin committee of the Ligue. */
  fundsUse: '',

  /** Press files: put them in public/presse/ and set the URL. */
  pressFiles: [
    { label: 'Communiqué de presse', format: 'PDF', url: '' },
    { label: 'Dossier de presse', format: 'PDF', url: '' },
    { label: 'Visuels haute définition', format: 'ZIP', url: '' },
    { label: 'Logo du secteur', format: 'ZIP', url: '' },
  ],

  legal: {
    /** Not a missing value: hiding it would claim the association already exists. */
    status: 'en cours de constitution',
    headOffice: '',
    /** Name and role. */
    publicationDirector: '',
    /** Name, address and phone of the hosts (Vercel and Hostinger). */
    host: '',
    dataRetention: '',
    cookies: '',
    photoCredits: '',
  },
};
