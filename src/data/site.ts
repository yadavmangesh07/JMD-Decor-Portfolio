import { assetUrl } from '../utils/asset';

export type ShowcaseCategory = 'all' | 'after-dark' | 'facades' | 'retail';

export interface ShowcaseItem {
  id: string;
  src: string;
  name: string;
  tag: string;
  category: Exclude<ShowcaseCategory, 'all'>;
  width: number;
  height: number;
  featured?: boolean;
}

export interface ContactPerson {
  name: string;
  phone: string;
  tel: string;
  whatsapp: string;
}

export interface ServiceItem {
  num: string;
  title: string;
  description: string;
  highlights: string[];
  icon: 'pen' | 'cog' | 'truck' | 'wrench';
}

export interface CapabilityItem {
  title: string;
  description: string;
  icon: 'grid' | 'store' | 'clipboard' | 'wrench';
}

export const SITE = {
  brand: 'JMD Décor',
  tagline: 'A trusted partner in remarkable branding experiences. Today — and tomorrow.',
  eyebrow: 'Architectural Signage · Goregaon, Mumbai',
  lede: 'Turnkey signage solutions, innovative brand elements, and program management support services.',
  years: 25,
  addressLines: [
    '210, Ashirwad Industrial Estate, Building No. 5',
    'Ram Mandir Road, Goregaon (W)',
    'Mumbai – 400104',
  ],
  mapsQuery:
    'https://www.google.com/maps/search/?api=1&query=210+Ashirwad+Industrial+Estate+Ram+Mandir+Road+Goregaon+West+Mumbai+400104',
  categories: ['ACP', 'Signage', 'Fabrication', 'Printing'] as const,
  contacts: [
    {
      name: 'Ramesh Yadav',
      phone: '9819707090',
      tel: '+919819707090',
      whatsapp: '919819707090',
    },
    {
      name: 'Sumit Yadav',
      phone: '9137757110',
      tel: '+919137757110',
      whatsapp: '919137757110',
    },
  ] satisfies ContactPerson[],
  emails: ['jmdsignage.2010@gmail.com', 'jmdsignage.2021@gmail.com'] as const,
  primaryEmail: 'jmdsignage.2021@gmail.com',
  /* Add full URLs here to automatically turn the footer/contact icons into clickable links */
  social: {
    youtube: '',
    instagram: '',
  },
} as const;

export const CLIENT_BRANDS = [
  'Nykaa Luxe',
  'Godrej Nature’s Basket',
  'Mango',
  'GAP',
  'NEXT',
  'Nautica',
  'MR. D.I.Y.',
  'LUSH',
  'Palmonas',
  'Smartworks',
  'Wonderchef',
  'Ballantine’s',
  'Hypercity',
  'Big Bazaar',
  'Brand Factory',
  'Only Vimal',
] as const;

export const CAPABILITIES: CapabilityItem[] = [
  {
    title: 'Brand Implementation',
    description:
      'Consistent execution ensuring your brand values are faithfully represented from design through installation.',
    icon: 'grid',
  },
  {
    title: 'Signs & Brand Elements',
    description:
      'Fabrication and installation of lit, dimensional, and facade elements using proven materials and tooling.',
    icon: 'store',
  },
  {
    title: 'Program Management',
    description:
      'End-to-end coordination covering site surveys, scheduling, permitting support, and vendor management.',
    icon: 'clipboard',
  },
  {
    title: 'Repair & Maintenance',
    description:
      'Responsive ongoing service, LED replacements, cleaning, and structural upkeep across every site.',
    icon: 'wrench',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    num: '01',
    title: 'Design',
    description:
      'Integrity of the customer’s brand is paramount for the brand-implementation scope from concept to construction.',
    highlights: ['Site surveys & measurements', 'Technical drawings & specs', 'Lighting & material planning'],
    icon: 'pen',
  },
  {
    num: '02',
    title: 'Manufacturing',
    description:
      'At JMD Décor, we pride ourselves on our ability to design and manufacture whatever your brand can imagine.',
    highlights: ['ACP cladding & routing', '3D acrylic, SS & halo-lit letters', 'Neon & large-format printing'],
    icon: 'cog',
  },
  {
    num: '03',
    title: 'Installation',
    description:
      'Proper installation of your signage is a critical step in the completion of your project. For us it is a priority.',
    highlights: ['Mall & high-street rollouts', 'Rooftop & facade rigging', 'Electrical & finish QA'],
    icon: 'truck',
  },
  {
    num: '04',
    title: 'Maintenance',
    description:
      'We provide ongoing maintenance and repair services so your signs stay crisp and illuminated year-round.',
    highlights: ['Scheduled inspection & cleaning', 'Power supply & LED retrofits', 'Rapid damage repairs'],
    icon: 'wrench',
  },
];

export const WHY_US = [
  'Unique signage solutions',
  'State-of-the-art equipment',
  'Expert crew of custom sign makers',
  'Premium materials',
  'Constantly updated list of products',
  'Licensed products and services',
] as const;

export const SHOWCASE_FILTERS: { id: ShowcaseCategory; label: string; shortLabel: string }[] = [
  { id: 'all', label: 'All work', shortLabel: 'All' },
  { id: 'after-dark', label: 'After dark', shortLabel: 'After dark' },
  { id: 'facades', label: 'Facades & large format', shortLabel: 'Facades' },
  { id: 'retail', label: 'Retail & malls', shortLabel: 'Retail' },
];

export const SHOWCASE_ITEMS: ShowcaseItem[] = [
  // After dark (12)
  {
    id: 'lush',
    src: assetUrl('img/lush.webp'),
    name: 'LUSH',
    tag: 'Halo-lit 3D letters',
    category: 'after-dark',
    width: 1400,
    height: 620,
    featured: true,
  },
  {
    id: 'nykaa-luxe',
    src: assetUrl('img/nykaa-luxe.webp'),
    name: 'Nykaa Luxe',
    tag: 'Illuminated storefront',
    category: 'after-dark',
    width: 1200,
    height: 1078,
    featured: true,
  },
  {
    id: 'integrated',
    src: assetUrl('img/integrated.webp'),
    name: 'Integrated 360/365',
    tag: 'Halo-lit panel',
    category: 'after-dark',
    width: 1280,
    height: 960,
  },
  {
    id: 'ballantines',
    src: assetUrl('img/ballantines.webp'),
    name: 'Ballantine’s',
    tag: 'Backlit script',
    category: 'after-dark',
    width: 1032,
    height: 581,
  },
  {
    id: 'godrej',
    src: assetUrl('img/godrej.webp'),
    name: 'Godrej Nature’s Basket',
    tag: 'Illuminated letters',
    category: 'after-dark',
    width: 1280,
    height: 960,
  },
  {
    id: 'roadster',
    src: assetUrl('img/roadster.webp'),
    name: 'The Roadster Life Co.',
    tag: 'Backlit letters',
    category: 'after-dark',
    width: 283,
    height: 397,
  },
  {
    id: 'trumpet',
    src: assetUrl('img/trumpet.webp'),
    name: 'Trumpet Sky Lounge',
    tag: 'Backlit emblem',
    category: 'after-dark',
    width: 383,
    height: 511,
  },
  {
    id: 'bigbazaar-mr',
    src: assetUrl('img/bigbazaar-mr.webp'),
    name: 'Big Bazaar',
    tag: 'RGB lit letters',
    category: 'after-dark',
    width: 596,
    height: 184,
  },
  {
    id: 'neon1969',
    src: assetUrl('img/neon1969.webp'),
    name: '1969',
    tag: 'Outline lit letters',
    category: 'after-dark',
    width: 283,
    height: 184,
  },
  {
    id: 'facts',
    src: assetUrl('img/facts.webp'),
    name: 'Face the Facts Baby',
    tag: 'Neon',
    category: 'after-dark',
    width: 283,
    height: 184,
  },
  {
    id: 'sleeplate',
    src: assetUrl('img/sleeplate.webp'),
    name: 'Sleep Late',
    tag: 'Neon',
    category: 'after-dark',
    width: 283,
    height: 184,
  },
  {
    id: 'airlink',
    src: assetUrl('img/airlink.webp'),
    name: 'Hotel Airlink',
    tag: 'Halo-lit letters',
    category: 'after-dark',
    width: 283,
    height: 184,
  },

  // Facades & large format (9)
  {
    id: 'mrdiy',
    src: assetUrl('img/mrdiy.webp'),
    name: 'MR. D.I.Y.',
    tag: 'ACP facade & 3D letters',
    category: 'facades',
    width: 864,
    height: 674,
    featured: true,
  },
  {
    id: 'reliance',
    src: assetUrl('img/reliance.webp'),
    name: 'Four Decades of Serving India',
    tag: 'Large-format print',
    category: 'facades',
    width: 1400,
    height: 787,
    featured: true,
  },
  {
    id: 'nykaa-trend',
    src: assetUrl('img/nykaa-trend.webp'),
    name: 'Nykaa On Trend',
    tag: 'Fluted facade signage',
    category: 'facades',
    width: 620,
    height: 632,
  },
  {
    id: 'bigbazaar',
    src: assetUrl('img/bigbazaar.webp'),
    name: 'Big Bazaar',
    tag: 'Facade letters',
    category: 'facades',
    width: 1152,
    height: 532,
  },
  {
    id: 'hypercity',
    src: assetUrl('img/hypercity.webp'),
    name: 'Hypercity',
    tag: 'Facade panel',
    category: 'facades',
    width: 607,
    height: 1080,
  },
  {
    id: 'palai',
    src: assetUrl('img/palai.webp'),
    name: 'The Club, Palai Villas',
    tag: 'Wall letters',
    category: 'facades',
    width: 774,
    height: 1032,
  },
  {
    id: 'smartworks-rooftop',
    src: assetUrl('img/smartworks-rooftop.webp'),
    name: 'Smartworks · Episource',
    tag: 'Rooftop sign',
    category: 'facades',
    width: 596,
    height: 397,
  },
  {
    id: 'brandfactory',
    src: assetUrl('img/brandfactory.webp'),
    name: 'Brand Factory',
    tag: 'ACP facade',
    category: 'facades',
    width: 596,
    height: 184,
  },
  {
    id: 'smartworks',
    src: assetUrl('img/smartworks.webp'),
    name: 'Smartworks · Episource',
    tag: 'Facade signage',
    category: 'facades',
    width: 283,
    height: 184,
  },

  // Retail & malls (9)
  {
    id: 'next-storefront',
    src: assetUrl('img/next-storefront.webp'),
    name: 'NEXT',
    tag: 'Front-lit 3D letters',
    category: 'retail',
    width: 1110,
    height: 896,
    featured: true,
  },
  {
    id: 'palmonas-fascia',
    src: assetUrl('img/palmonas-fascia.webp'),
    name: 'PALMONAS',
    tag: 'Illuminated fascia letters',
    category: 'retail',
    width: 979,
    height: 376,
    featured: true,
  },
  {
    id: 'mango',
    src: assetUrl('img/mango.webp'),
    name: 'Mango',
    tag: '3D letters',
    category: 'retail',
    width: 1337,
    height: 563,
  },
  {
    id: 'vimal',
    src: assetUrl('img/vimal.webp'),
    name: 'Only Vimal',
    tag: 'Dimensional letters',
    category: 'retail',
    width: 960,
    height: 720,
  },
  {
    id: 'lightbox',
    src: assetUrl('img/lightbox.webp'),
    name: 'Wonderchef',
    tag: 'Lightboxes',
    category: 'retail',
    width: 1032,
    height: 774,
  },
  {
    id: 'gap',
    src: assetUrl('img/gap.webp'),
    name: 'GAP',
    tag: 'Backlit logo boxes',
    category: 'retail',
    width: 596,
    height: 184,
  },
  {
    id: 'nautica',
    src: assetUrl('img/nautica.webp'),
    name: 'Nautica',
    tag: 'Fascia letters',
    category: 'retail',
    width: 283,
    height: 184,
  },
  {
    id: 'bf-interior',
    src: assetUrl('img/bf-interior.webp'),
    name: 'Brand Factory',
    tag: 'Opening hoarding',
    category: 'retail',
    width: 283,
    height: 184,
  },
  {
    id: 'mango-open',
    src: assetUrl('img/mango-open.webp'),
    name: 'Mango',
    tag: 'Opening hoarding',
    category: 'retail',
    width: 283,
    height: 184,
  },
];

export const NAV_SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'clients', label: 'Clients' },
  { id: 'services', label: 'Services' },
  { id: 'process', label: 'Process' },
  { id: 'showcase', label: 'Showcase' },
  { id: 'contact', label: 'Contact' },
] as const;

export const SECTION_LABELS: Record<string, string> = {
  top: 'Welcome',
  about: 'About us',
  clients: 'Clients',
  services: 'Services',
  process: 'Process',
  showcase: 'Showcase',
  contact: 'Contact us',
};
