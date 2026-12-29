export const CATEGORY_SUBCATEGORIES: Record<string, string[]> = {
  'Beauty & Personal Care': [
    'Hair Salon & Styling',
    'Barbershop',
    'Skincare & Spa',
    'Makeup Studio',
    'Nail Lounge',
  ],
  'Food & Hospitality': [
    'Restaurant & Bistro',
    'Cafe & Bakery',
    'Catering Services',
    'Lounge & Bar',
    'Boutique Hotel',
  ],
  'Technology & IT': [
    'Software Development',
    'Managed IT Support',
    'Cloud & Cybersecurity',
    'Networking & Hardware',
    'Digital Agency',
  ],
  'Retail & Fashion': [
    'Apparel & Boutique',
    'Footwear & Leather',
    'Home Goods',
    'Electronics Retail',
    'Specialty Market',
  ],
  'Health & Wellness': [
    'Dental Clinic',
    'Eye Care Center',
    'General Clinic',
    'Fitness Studio',
    'Pharmacy',
  ],
  'Professional Services': [
    'Accounting & Tax',
    'Legal Advisory',
    'Real Estate',
    'Architecture & Design',
    'Business Consulting',
  ],
  'Home & Maintenance': [
    'Plumbing & Electrical',
    'Interior Renovations',
    'Cleaning Services',
    'Landscaping',
    'Security Systems',
  ],
};

export const KENYA_COUNTIES: Record<string, string[]> = {
  Nairobi: [
    'Westlands',
    'Kilimani',
    'Upper Hill',
    'Langata',
    'Kasarani',
    'Embakasi',
    'CBD / Starehe',
    'Lavington',
  ],
  Mombasa: ['Nyali', 'Mvita', 'Kisauni', 'Likoni', 'Changamwe'],
  Kisumu: ['Kisumu Central', 'Milimani', 'Kisumu East', 'Kisumu West'],
  Nakuru: ['Nakuru East', 'Nakuru West', 'Naivasha', 'Gilgil'],
  Kiambu: ['Thika', 'Ruiru', 'Kikuyu', 'Kiambu Town', 'Juja'],
  Kajiado: ['Kitengela', 'Rongai', 'Ngong', 'Kajiado Central'],
  UasinGishu: ['Eldoret East', 'Eldoret West', 'Soy', 'Kapseret'],
};

export const TIME_OPTIONS = [
  '6:00 AM',
  '6:30 AM',
  '7:00 AM',
  '7:30 AM',
  '8:00 AM',
  '8:30 AM',
  '9:00 AM',
  '9:30 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '1:00 PM',
  '2:00 PM',
  '3:00 PM',
  '4:00 PM',
  '5:00 PM',
  '5:30 PM',
  '6:00 PM',
  '6:30 PM',
  '7:00 PM',
  '7:30 PM',
  '8:00 PM',
  '8:30 PM',
  '9:00 PM',
  '9:30 PM',
  '10:00 PM',
  '10:30 PM',
  '11:00 PM',
  '11:30 PM',
];

export type PricingMethod = 'starting_from' | 'fixed' | 'range' | 'quotation';

export interface WizardService {
  id: string;
  name: string;
  description: string;
  pricingMethod: PricingMethod;
  price: string;
  maxPrice: string;
}

export interface DayHour {
  day: string;
  open: boolean;
  start: string;
  end: string;
}

export const INITIAL_HOURS: DayHour[] = [
  { day: 'Monday', open: true, start: '8:00 AM', end: '6:00 PM' },
  { day: 'Tuesday', open: true, start: '8:00 AM', end: '6:00 PM' },
  { day: 'Wednesday', open: true, start: '8:00 AM', end: '6:00 PM' },
  { day: 'Thursday', open: true, start: '8:00 AM', end: '6:00 PM' },
  { day: 'Friday', open: true, start: '8:00 AM', end: '6:00 PM' },
  { day: 'Saturday', open: true, start: '8:00 AM', end: '6:00 PM' },
  { day: 'Sunday', open: true, start: '8:00 AM', end: '6:00 PM' },
];

export interface ReadinessQuestion {
  id: string;
  code: string;
  categoryLabel: string;
  question: string;
  weight: number;
  icon: 'sparkles' | 'globe' | 'mail' | 'map' | 'users' | 'trending' | 'star';
  recommendationTitle: string;
  recommendationDesc: string;
  impactOrder: number;
  highestImpact?: boolean;
}

export const READINESS_QUESTIONS: ReadinessQuestion[] = [
  {
    id: 'logo',
    code: '01',
    categoryLabel: 'PROFESSIONAL LOGO',
    question: 'Do you have a professional logo and consistent brand look?',
    weight: 15,
    icon: 'sparkles',
    recommendationTitle: 'Design a cohesive brand identity',
    recommendationDesc:
      'A crisp logo and color system help customers recognise and trust your business.',
    impactOrder: 4,
  },
  {
    id: 'website',
    code: '02',
    categoryLabel: 'BUSINESS WEBSITE',
    question: 'Does your business have an active, mobile-friendly website?',
    weight: 20,
    icon: 'globe',
    recommendationTitle: 'Launch mobile-friendly website',
    recommendationDesc:
      'A simple website helps customers understand your offer and find you through search.',
    impactOrder: 1,
    highestImpact: true,
  },
  {
    id: 'email',
    code: '03',
    categoryLabel: 'PROFESSIONAL EMAIL',
    question: 'Do you use an email address with your business domain?',
    weight: 15,
    icon: 'mail',
    recommendationTitle: 'Set up professional business email',
    recommendationDesc:
      'A domain-based email builds confidence when customers contact or pay you.',
    impactOrder: 2,
  },
  {
    id: 'google',
    code: '04',
    categoryLabel: 'GOOGLE PRESENCE',
    question: 'Is your Google Business Profile claimed and up to date?',
    weight: 15,
    icon: 'map',
    recommendationTitle: 'Optimize your Google Business Profile',
    recommendationDesc:
      'Accurate Google information helps nearby customers discover and navigate to you.',
    impactOrder: 3,
  },
  {
    id: 'social',
    code: '05',
    categoryLabel: 'SOCIAL PRESENCE',
    question: 'Do you post consistently on at least one social platform?',
    weight: 15,
    icon: 'users',
    recommendationTitle: 'Build consistent social content',
    recommendationDesc:
      'Weekly updates keep your brand active and drive local word-of-mouth.',
    impactOrder: 5,
  },
  {
    id: 'marketing',
    code: '06',
    categoryLabel: 'DIGITAL MARKETING',
    question: 'Do you actively use digital marketing to attract customers?',
    weight: 10,
    icon: 'trending',
    recommendationTitle: 'Start targeted local promotions',
    recommendationDesc:
      'Focused campaigns bring high-intent customers directly to your listing.',
    impactOrder: 6,
  },
  {
    id: 'reviews',
    code: '07',
    categoryLabel: 'CUSTOMER REVIEWS',
    question: 'Do you regularly ask customers for online reviews?',
    weight: 10,
    icon: 'star',
    recommendationTitle: 'Grow verified customer reviews',
    recommendationDesc:
      'Recent reviews boost ranking and reassure new visitors before they book.',
    impactOrder: 7,
  },
];

export function formatServicePrice(service: WizardService): string {
  const cleanPrice = service.price.trim() || '0';
  const cleanMax = service.maxPrice.trim() || cleanPrice;
  switch (service.pricingMethod) {
    case 'starting_from':
      return `From : Ksh ${Number(cleanPrice.replace(/,/g, '') || 0).toLocaleString()}`;
    case 'fixed':
      return `Fixed : Ksh ${Number(cleanPrice.replace(/,/g, '') || 0).toLocaleString()}`;
    case 'range':
      return `Range : Ksh ${Number(cleanPrice.replace(/,/g, '') || 0).toLocaleString()} - ${Number(
        cleanMax.replace(/,/g, '') || 0
      ).toLocaleString()}`;
    case 'quotation':
      return 'Request a quotation';
  }
}
