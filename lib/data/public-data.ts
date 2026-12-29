export interface PublicBusinessService {
  id: string;
  number?: string;
  name: string;
  description: string;
  priceLabel?: string;
}

export interface PublicBusinessReview {
  id: string;
  authorName: string;
  initials: string;
  avatarColor: string;
  rating: number;
  dateLabel: string;
  comment: string;
  helpfulCount: number;
}

export interface PublicBusinessHour {
  day: string;
  hours: string;
  closed?: boolean;
}

export interface PublicBusinessGalleryItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
}

export interface PublicBusiness {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: string;
  categorySlug: string;
  subCategory: string;
  rating: number;
  reviewCount: number;
  description: string;
  aboutParagraphs: string[];
  location: string;
  address: string;
  county: string;
  website: string;
  phone: string;
  whatsapp: string;
  email: string;
  hours: string;
  openNow: boolean;
  closeTime: string;
  hoursSchedule: PublicBusinessHour[];
  image: string;
  coverImage: string;
  logoInitials: string;
  logoBg: string;
  photoCount: number;
  featured?: boolean;
  verified: boolean;
  services: string[];
  serviceItems: PublicBusinessService[];
  reviews: PublicBusinessReview[];
  ratingBreakdown: Record<1 | 2 | 3 | 4 | 5, number>;
  gallery: PublicBusinessGalleryItem[];
}

export interface PublicCategory {
  id: string;
  slug: string;
  label: string;
  count: string;
}

export interface DirectoryCategory {
  slug: string;
  label: string;
  description: string;
  countLabel: string;
  totalCount: number;
  accentColor: string;
  image: string;
  subCategories: { name: string; count: number }[];
  relatedSlugs: string[];
}

export interface CountyCount {
  name: string;
  count: string;
}

const DEFAULT_HOURS_WEEKDAY: PublicBusinessHour[] = [
  { day: 'MONDAY', hours: '8:00 AM – 6:00 PM' },
  { day: 'TUESDAY', hours: '8:00 AM – 6:00 PM' },
  { day: 'WEDNESDAY', hours: '8:00 AM – 6:00 PM' },
  { day: 'THURSDAY', hours: '8:00 AM – 6:00 PM' },
  { day: 'FRIDAY', hours: '8:00 AM – 6:00 PM' },
  { day: 'SATURDAY', hours: '9:00 AM – 4:00 PM' },
  { day: 'SUNDAY', hours: 'Closed', closed: true },
];

const DEFAULT_HOURS_DAILY: PublicBusinessHour[] = [
  { day: 'MONDAY', hours: '8:00 AM – 9:00 PM' },
  { day: 'TUESDAY', hours: '8:00 AM – 9:00 PM' },
  { day: 'WEDNESDAY', hours: '8:00 AM – 9:00 PM' },
  { day: 'THURSDAY', hours: '8:00 AM – 9:00 PM' },
  { day: 'FRIDAY', hours: '8:00 AM – 10:00 PM' },
  { day: 'SATURDAY', hours: '9:00 AM – 10:00 PM' },
  { day: 'SUNDAY', hours: '10:00 AM – 8:00 PM' },
];

const HEALTHCARE_SERVICES: PublicBusinessService[] = [
  {
    id: 'srv-1',
    number: '01',
    name: 'Specialist Consultations',
    description: 'Initial and follow-up specialist consultations with comprehensive evaluation.',
    priceLabel: 'Price range: Ksh 2,500 – 4,000',
  },
  {
    id: 'srv-2',
    number: '02',
    name: 'Diagnostic Screening & Labs',
    description: 'Full digital testing, blood panels, and accurate same-day reporting.',
    priceLabel: 'Price range: Ksh 1,800 – 5,500',
  },
  {
    id: 'srv-3',
    number: '03',
    name: 'Outpatient Procedures',
    description: 'Safe minor outpatient care performed in modern accredited suites.',
  },
  {
    id: 'srv-4',
    number: '04',
    name: 'Preventive Wellness Check',
    description: 'Annual health screening tailored for individuals and corporate teams.',
    priceLabel: 'Price range: Ksh 4,500 – 9,000',
  },
  {
    id: 'srv-5',
    number: '05',
    name: 'Prescription & Pharmacy Care',
    description: 'Dispensing of genuine prescribed medication with pharmacist guidance.',
  },
  {
    id: 'srv-6',
    name: 'Paediatric Care',
    description: 'Gentle specialist care for infants, children, and adolescents.',
  },
  {
    id: 'srv-7',
    name: 'Dental & Optical Referrals',
    description: 'Coordinated referral network with trusted partner clinics across Nairobi.',
  },
  {
    id: 'srv-8',
    name: 'Vaccination & Immunisation',
    description: 'Routine childhood vaccines and travel immunisation certificates.',
  },
  {
    id: 'srv-9',
    name: 'Corporate Medical Covers',
    description: 'Flexible outpatient medical packages and direct SHA/insurance billing.',
  },
  {
    id: 'srv-10',
    name: 'Telehealth Follow-Ups',
    description: 'Convenient phone and video review appointments for returning patients.',
  },
];

const BEAUTY_SERVICES: PublicBusinessService[] = [
  {
    id: 'bs-1',
    number: '01',
    name: 'Bridal Hair & Makeup',
    description: 'Full trial plus wedding-day soft glam styling for brides and bridal parties.',
    priceLabel: 'Price range: Ksh 8,500 – 18,000',
  },
  {
    id: 'bs-2',
    number: '02',
    name: 'Botanical Keratin Treatment',
    description: 'Sulphate-free smoothing and deep hydration tailored for textured hair.',
    priceLabel: 'Price range: Ksh 4,500 – 7,500',
  },
  {
    id: 'bs-3',
    number: '03',
    name: 'Express Manicure & Pedicure',
    description: 'Clean cuticle care, gel polish, and nourishing shea butter finish.',
    priceLabel: 'Price range: Ksh 1,500 – 3,200',
  },
  {
    id: 'bs-4',
    number: '04',
    name: 'Glow Facial & Skincare',
    description: 'Deep cleansing botanical facial designed for bright, balanced skin.',
    priceLabel: 'Price range: Ksh 3,000 – 5,500',
  },
  {
    id: 'bs-5',
    number: '05',
    name: 'Protective Braids & Locs',
    description: 'Knotless braids, twists, and neat retwists using lightweight extensions.',
  },
  {
    id: 'bs-6',
    name: 'Lash Lift & Brow Shaping',
    description: 'Natural curl lash lift and precision brow lamination and tinting.',
  },
];

const RESTAURANT_SERVICES: PublicBusinessService[] = [
  {
    id: 'rs-1',
    number: '01',
    name: 'Private Dinner Reservations',
    description: 'Dedicated candlelit seating and curated multi-course tasting menus.',
    priceLabel: 'Price range: Ksh 3,500 – 6,500 / guest',
  },
  {
    id: 'rs-2',
    number: '02',
    name: 'Corporate Catering',
    description: 'On-time office lunch platters, conference buffets, and tea breaks.',
  },
  {
    id: 'rs-3',
    number: '03',
    name: 'Weekend Brunch Experience',
    description: 'Wood-fired breakfast favourites, fresh juices, and Kenyan specialty coffee.',
    priceLabel: 'Price range: Ksh 1,800 – 2,900',
  },
  {
    id: 'rs-4',
    number: '04',
    name: 'Event Venue Hire',
    description: 'Intimate courtyard hosting for birthdays, launches, and family celebrations.',
  },
  {
    id: 'rs-5',
    number: '05',
    name: 'Takeaway & Express Delivery',
    description: 'Freshly sealed meals dispatched across Nairobi within 45 minutes.',
  },
  {
    id: 'rs-6',
    name: 'Custom Cakes & Platters',
    description: 'Artisanal celebration cakes and grazing boards made to order.',
  },
];

const TECH_SERVICES: PublicBusinessService[] = [
  {
    id: 'ts-1',
    number: '01',
    name: 'Cloud Migration & Setup',
    description: 'Zero-downtime migration to modern cloud workspaces and automated backups.',
    priceLabel: 'Price range: Ksh 25,000 – 120,000',
  },
  {
    id: 'ts-2',
    number: '02',
    name: 'Managed Office Wi-Fi & LAN',
    description: 'Structured cabling, firewall configuration, and high-availability wireless.',
  },
  {
    id: 'ts-3',
    number: '03',
    name: 'Cybersecurity Audits',
    description: 'Vulnerability assessments, staff phishing training, and endpoint protection.',
    priceLabel: 'Price range: Ksh 35,000 – 90,000',
  },
  {
    id: 'ts-4',
    number: '04',
    name: 'Helpdesk & On-Site Support',
    description: 'Same-day IT support retainers for growing Kenyan SMEs and enterprises.',
  },
  {
    id: 'ts-5',
    number: '05',
    name: 'Web & ERP Integration',
    description: 'M-Pesa API integration, eTIMS readiness, and custom web portals.',
  },
  {
    id: 'ts-6',
    name: 'Hardware Procurement',
    description: 'Genuine laptops, servers, and UPS units with local warranty coverage.',
  },
];

const LEGAL_SERVICES: PublicBusinessService[] = [
  {
    id: 'lg-1',
    number: '01',
    name: 'Property Conveyancing',
    description: 'Due diligence, sale agreements, and land title transfers across Kenya.',
  },
  {
    id: 'lg-2',
    number: '02',
    name: 'Company Registration',
    description: 'Business incorporation, CR12 filings, and shareholder agreements.',
    priceLabel: 'Price range: Ksh 15,000 – 35,000',
  },
  {
    id: 'lg-3',
    number: '03',
    name: 'Commercial Contracts',
    description: 'Drafting and reviewing supplier, lease, and employment agreements.',
  },
  {
    id: 'lg-4',
    number: '04',
    name: 'Regulatory Compliance',
    description: 'Licensing audits, data protection registration, and advisory retainers.',
  },
];

const AUTO_SERVICES: PublicBusinessService[] = [
  {
    id: 'au-1',
    number: '01',
    name: 'Computerised Diagnostics',
    description: 'Full OBD engine, transmission, and electrical system fault scanning.',
    priceLabel: 'Price range: Ksh 2,000 – 3,500',
  },
  {
    id: 'au-2',
    number: '02',
    name: 'Full Vehicle Service',
    description: 'Oil, filters, brake inspection, and 40-point safety checklist.',
    priceLabel: 'Price range: Ksh 6,500 – 15,000',
  },
  {
    id: 'au-3',
    number: '03',
    name: 'Wheel Alignment & Balancing',
    description: 'Laser 3D alignment for smooth handling and extended tyre life.',
  },
  {
    id: 'au-4',
    number: '04',
    name: 'Fleet Maintenance Plans',
    description: 'Scheduled corporate fleet servicing with consolidated monthly billing.',
  },
];

const SAMPLE_REVIEWS: PublicBusinessReview[] = [
  {
    id: 'rev-1',
    authorName: 'Grace Mwangi',
    initials: 'GM',
    avatarColor: 'bg-[#d1fae5] text-[#047857]',
    rating: 5,
    dateLabel: '2 weeks ago',
    comment:
      'Exceptional service from start to finish! The team was thorough, welcoming, and explained every step clearly. Modern space and zero stress — highly recommended.',
    helpfulCount: 12,
  },
  {
    id: 'rev-2',
    authorName: 'James Odhiambo',
    initials: 'JO',
    avatarColor: 'bg-[#dbeafe] text-[#1d4ed8]',
    rating: 4,
    dateLabel: '1 month ago',
    comment:
      'Very professional staff and clean environment. Fast turnaround and transparent pricing. Slight wait on Saturday morning, which was understandable given how busy they were.',
    helpfulCount: 8,
  },
  {
    id: 'rev-3',
    authorName: 'Amina Hassan',
    initials: 'AH',
    avatarColor: 'bg-[#ede9fe] text-[#6d28d9]',
    rating: 5,
    dateLabel: '1 month ago',
    comment:
      'Came here based on a friend’s recommendation and was genuinely impressed. Patient team, honest advice, and great value for the quality of care received.',
    helpfulCount: 15,
  },
];

function makeGallery(title: string, primary: string): PublicBusinessGalleryItem[] {
  const pool = [
    { src: primary, alt: `${title} main view`, caption: `Inside ${title}` },
    { src: '/images/tech-solutions.jpg', alt: `${title} workspace`, caption: 'Modern client reception & workspace' },
    { src: '/images/glow-beauty.jpg', alt: `${title} team experience`, caption: 'Dedicated specialists at work' },
    { src: '/images/taste-hub.jpg', alt: `${title} waiting lounge`, caption: 'Comfortable waiting & consultation lounge' },
    { src: primary, alt: `${title} detail view`, caption: 'Signature service environment' },
    { src: '/images/tech-solutions.jpg', alt: `${title} facilities`, caption: 'Clean, well-equipped studio facilities' },
  ];
  return pool.map((item, idx) => ({ id: `gal-${idx + 1}`, ...item }));
}

export const PUBLIC_CATEGORIES: PublicCategory[] = [
  { id: 'Restaurant', slug: 'entertainment', label: 'Restaurant', count: '14,200+' },
  { id: 'Doctors', slug: 'healthcare', label: 'Doctors', count: '8,450+' },
  { id: 'Shopping', slug: 'shopping', label: 'Shopping', count: '21,300+' },
  { id: 'Legal', slug: 'legal', label: 'Legal', count: '4,120+' },
  { id: 'Real Estate', slug: 'construction', label: 'Real Estate', count: '9,840+' },
  { id: 'Contractor', slug: 'home-services', label: 'Contractor', count: '11,650+' },
  { id: 'Automotive', slug: 'automotive', label: 'Automotive', count: '7,900+' },
  { id: 'Schools', slug: 'education', label: 'Schools', count: '6,380+' },
];

export const ALL_BUSINESS_CATEGORIES: DirectoryCategory[] = [
  {
    slug: 'shopping',
    label: 'Shopping',
    description: 'Retail shops, ecommerce & product outlets',
    countLabel: '8.6k businesses',
    totalCount: 8620,
    accentColor: 'text-[#ea580c]',
    image: '/images/glow-beauty.jpg',
    subCategories: [
      { name: 'Beauty & Grooming', count: 142 },
      { name: 'Fashion & Apparel', count: 215 },
      { name: 'Electronics & Gadgets', count: 128 },
      { name: 'Home & Decor', count: 84 },
      { name: 'Bookshops & Stationery', count: 46 },
    ],
    relatedSlugs: ['wholesale', 'entertainment', 'home-services', 'business-services', 'healthcare'],
  },
  {
    slug: 'marketing',
    label: 'Marketing',
    description: 'Advertising agencies, branding & growth professionals',
    countLabel: '6.1k businesses',
    totalCount: 6140,
    accentColor: 'text-[#db2777]',
    image: '/images/tech-solutions.jpg',
    subCategories: [
      { name: 'Digital Marketing', count: 96 },
      { name: 'Branding & Design', count: 78 },
      { name: 'PR & Media Buying', count: 42 },
      { name: 'Photography & Video', count: 61 },
    ],
    relatedSlugs: ['consulting', 'business-services', 'entertainment', 'public-figures'],
  },
  {
    slug: 'travel',
    label: 'Travel',
    description: 'Tour operators, travel agencies & hospitality providers',
    countLabel: '5.8k businesses',
    totalCount: 5830,
    accentColor: 'text-[#e11d48]',
    image: '/images/taste-hub.jpg',
    subCategories: [
      { name: 'Tour Operators', count: 112 },
      { name: 'Hotels & Lodges', count: 164 },
      { name: 'Air Ticketing & Visas', count: 49 },
      { name: 'Car Hire & Safaris', count: 63 },
    ],
    relatedSlugs: ['transport', 'entertainment', 'shopping', 'healthcare'],
  },
  {
    slug: 'transport',
    label: 'Transport',
    description: 'Logistics, delivery & transportation companies',
    countLabel: '5.2k businesses',
    totalCount: 5210,
    accentColor: 'text-[#9333ea]',
    image: '/images/tech-solutions.jpg',
    subCategories: [
      { name: 'Courier & Last-Mile', count: 88 },
      { name: 'Freight & Cargo', count: 74 },
      { name: 'Chauffeur & Shuttles', count: 55 },
      { name: 'Moving Services', count: 31 },
    ],
    relatedSlugs: ['travel', 'automotive', 'wholesale', 'manufacturing'],
  },
  {
    slug: 'education',
    label: 'Education',
    description: 'Schools, colleges, tutors & training institutions',
    countLabel: '5k businesses',
    totalCount: 5040,
    accentColor: 'text-[#d97706]',
    image: '/images/tech-solutions.jpg',
    subCategories: [
      { name: 'Private Schools', count: 132 },
      { name: 'Colleges & Universities', count: 48 },
      { name: 'Vocational Training', count: 67 },
      { name: 'Private Tutors', count: 53 },
    ],
    relatedSlugs: ['consulting', 'healthcare', 'sports-fitness', 'business-services'],
  },
  {
    slug: 'automotive',
    label: 'Automotive',
    description: 'Vehicle dealers, repair shops & auto service providers',
    countLabel: '4.7k businesses',
    totalCount: 4720,
    accentColor: 'text-[#64748b]',
    image: '/images/tech-solutions.jpg',
    subCategories: [
      { name: 'Repair & Diagnostics', count: 118 },
      { name: 'Car Dealerships', count: 86 },
      { name: 'Spare Parts & Tyres', count: 94 },
      { name: 'Car Wash & Detailing', count: 62 },
    ],
    relatedSlugs: ['transport', 'energy', 'manufacturing', 'home-services'],
  },
  {
    slug: 'construction',
    label: 'Construction',
    description: 'Builders, contractors & construction services',
    countLabel: '4.2k businesses',
    totalCount: 4210,
    accentColor: 'text-[#059669]',
    image: '/images/tech-solutions.jpg',
    subCategories: [
      { name: 'General Contractors', count: 97 },
      { name: 'Architecture & Engineering', count: 64 },
      { name: 'Building Materials', count: 83 },
      { name: 'Real Estate Developers', count: 72 },
    ],
    relatedSlugs: ['home-services', 'service-providers', 'energy', 'manufacturing'],
  },
  {
    slug: 'home-services',
    label: 'Home Services',
    description: 'Cleaning, repair, maintenance & household support',
    countLabel: '4k businesses',
    totalCount: 4030,
    accentColor: 'text-[#2563eb]',
    image: '/images/taste-hub.jpg',
    subCategories: [
      { name: 'Plumbing & Electrical', count: 109 },
      { name: 'Cleaning & Laundry', count: 82 },
      { name: 'IT & Smart Home', count: 67 },
      { name: 'Pest Control & Landscaping', count: 44 },
    ],
    relatedSlugs: ['service-providers', 'construction', 'shopping', 'energy'],
  },
  {
    slug: 'sports-fitness',
    label: 'Sports & Fitness',
    description: 'Gyms, fitness centres, sports clubs & trainers',
    countLabel: '3.7k businesses',
    totalCount: 3740,
    accentColor: 'text-[#16a34a]',
    image: '/images/glow-beauty.jpg',
    subCategories: [
      { name: 'Gyms & Health Clubs', count: 76 },
      { name: 'Personal Trainers', count: 54 },
      { name: 'Yoga & Wellness Studios', count: 38 },
      { name: 'Sports Academies', count: 29 },
    ],
    relatedSlugs: ['healthcare', 'education', 'entertainment', 'shopping'],
  },
  {
    slug: 'consulting',
    label: 'Consulting',
    description: 'Strategic, financial & operational advisory firms',
    countLabel: '3.5k businesses',
    totalCount: 3520,
    accentColor: 'text-[#0891b2]',
    image: '/images/tech-solutions.jpg',
    subCategories: [
      { name: 'Management Advisory', count: 71 },
      { name: 'Tax & Accounting', count: 92 },
      { name: 'HR & Recruitment', count: 58 },
      { name: 'IT Strategy', count: 66 },
    ],
    relatedSlugs: ['legal', 'business-services', 'marketing', 'education'],
  },
  {
    slug: 'business-services',
    label: 'Business Services',
    description: 'Office support, corporate solutions, banks & saccos',
    countLabel: '3.3k businesses',
    totalCount: 3340,
    accentColor: 'text-[#475569]',
    image: '/images/tech-solutions.jpg',
    subCategories: [
      { name: 'IT & Cloud Services', count: 105 },
      { name: 'Co-working & Office Space', count: 43 },
      { name: 'Printing & Packaging', count: 68 },
      { name: 'Insurance & Saccos', count: 59 },
    ],
    relatedSlugs: ['consulting', 'legal', 'marketing', 'wholesale'],
  },
  {
    slug: 'legal',
    label: 'Legal',
    description: 'Law firms & legal professionals offering advisory services',
    countLabel: '3k businesses',
    totalCount: 3010,
    accentColor: 'text-[#7c3aed]',
    image: '/images/tech-solutions.jpg',
    subCategories: [
      { name: 'Corporate & Commercial', count: 84 },
      { name: 'Conveyancing & Property', count: 76 },
      { name: 'Family & Civil Law', count: 52 },
      { name: 'IP & Tax Law', count: 31 },
    ],
    relatedSlugs: ['consulting', 'business-services', 'construction', 'home-services'],
  },
  {
    slug: 'manufacturing',
    label: 'Manufacturing',
    description: 'Factories & companies producing goods at scale',
    countLabel: '2.6k businesses',
    totalCount: 2630,
    accentColor: 'text-[#dc2626]',
    image: '/images/tech-solutions.jpg',
    subCategories: [
      { name: 'Food & Beverage', count: 64 },
      { name: 'Packaging & Plastics', count: 47 },
      { name: 'Textiles & Apparel', count: 52 },
      { name: 'Metal & Fabrication', count: 39 },
    ],
    relatedSlugs: ['wholesale', 'agriculture', 'energy', 'transport'],
  },
  {
    slug: 'wholesale',
    label: 'Wholesale',
    description: 'Suppliers & distributors selling goods in bulk',
    countLabel: '2.4k businesses',
    totalCount: 2410,
    accentColor: 'text-[#9333ea]',
    image: '/images/taste-hub.jpg',
    subCategories: [
      { name: 'FMCG Distributors', count: 73 },
      { name: 'Hardware & Tools', count: 58 },
      { name: 'Medical Supplies', count: 41 },
      { name: 'Agricultural Inputs', count: 49 },
    ],
    relatedSlugs: ['shopping', 'manufacturing', 'transport', 'agriculture'],
  },
  {
    slug: 'agriculture',
    label: 'Agriculture',
    description: 'Farming, agribusiness & agricultural support services',
    countLabel: '2.2k businesses',
    totalCount: 2210,
    accentColor: 'text-[#15803d]',
    image: '/images/taste-hub.jpg',
    subCategories: [
      { name: 'Agro-dealers & Seeds', count: 81 },
      { name: 'Dairy & Livestock', count: 56 },
      { name: 'Irrigation & Greenhouses', count: 38 },
      { name: 'Produce Exporters', count: 44 },
    ],
    relatedSlugs: ['wholesale', 'manufacturing', 'energy', 'transport'],
  },
  {
    slug: 'energy',
    label: 'Energy',
    description: 'Energy suppliers, solar companies & utility providers',
    countLabel: '1.9k businesses',
    totalCount: 1920,
    accentColor: 'text-[#d97706]',
    image: '/images/tech-solutions.jpg',
    subCategories: [
      { name: 'Solar Installation', count: 79 },
      { name: 'Generators & Backup', count: 41 },
      { name: 'LPG & Fuel Suppliers', count: 52 },
      { name: 'Energy Audits', count: 23 },
    ],
    relatedSlugs: ['construction', 'home-services', 'manufacturing', 'agriculture'],
  },
  {
    slug: 'entertainment',
    label: 'Entertainment',
    description: 'Restaurants, lounges, cinemas & live music venues',
    countLabel: '1.6k businesses',
    totalCount: 1640,
    accentColor: 'text-[#dc2626]',
    image: '/images/taste-hub.jpg',
    subCategories: [
      { name: 'Restaurants & Dining', count: 148 },
      { name: 'Cafes & Bakeries', count: 96 },
      { name: 'Lounges & Nightlife', count: 64 },
      { name: 'Events & Live Music', count: 52 },
    ],
    relatedSlugs: ['travel', 'shopping', 'sports-fitness', 'marketing'],
  },
  {
    slug: 'service-providers',
    label: 'Service Providers',
    description: 'Trusted providers — plumbers, cleaners, electricians',
    countLabel: '1.5k businesses',
    totalCount: 1540,
    accentColor: 'text-[#059669]',
    image: '/images/glow-beauty.jpg',
    subCategories: [
      { name: 'Electrical Technicians', count: 63 },
      { name: 'Plumbers & Repairs', count: 59 },
      { name: 'Security Services', count: 41 },
      { name: 'Facility Management', count: 36 },
    ],
    relatedSlugs: ['home-services', 'construction', 'business-services', 'automotive'],
  },
  {
    slug: 'public-figures',
    label: 'Public Figures',
    description: 'Speakers, athletes, media personalities & creators',
    countLabel: '1.5k businesses',
    totalCount: 1490,
    accentColor: 'text-[#e11d48]',
    image: '/images/glow-beauty.jpg',
    subCategories: [
      { name: 'Keynote Speakers', count: 38 },
      { name: 'Content Creators', count: 67 },
      { name: 'Artists & Musicians', count: 52 },
      { name: 'Sports Personalities', count: 29 },
    ],
    relatedSlugs: ['marketing', 'entertainment', 'education', 'sports-fitness'],
  },
  {
    slug: 'miscellaneous',
    label: 'Miscellaneous',
    description: 'Specialised or niche services outside standard categories',
    countLabel: '740 businesses',
    totalCount: 740,
    accentColor: 'text-[#64748b]',
    image: '/images/taste-hub.jpg',
    subCategories: [
      { name: 'NGOs & Community', count: 44 },
      { name: 'Religious Organisations', count: 39 },
      { name: 'Pet Care & Vets', count: 32 },
      { name: 'Specialised Services', count: 51 },
    ],
    relatedSlugs: ['service-providers', 'business-services', 'healthcare', 'shopping'],
  },
];

export const HEALTHCARE_CATEGORY: DirectoryCategory = {
  slug: 'healthcare',
  label: 'Healthcare',
  description: 'Clinics, pharmacies, eye care, specialists & wellness centres',
  countLabel: '14.2k businesses',
  totalCount: 14210,
  accentColor: 'text-[#0070cc]',
  image: '/images/tech-solutions.jpg',
  subCategories: [
    { name: 'Pharmacies', count: 89 },
    { name: 'Clinics & ENT', count: 38 },
    { name: 'Wellness & Spa', count: 52 },
    { name: 'Medical Supplies', count: 7 },
    { name: 'Physiotherapy', count: 63 },
    { name: 'Occupational Safety', count: 135 },
    { name: 'Hygiene Services', count: 30 },
    { name: 'Safety Training', count: 30 },
  ],
  relatedSlugs: ['shopping', 'entertainment', 'sports-fitness', 'education', 'wholesale'],
};

const CATEGORY_ALIASES: Record<string, string> = {
  doctors: 'healthcare',
  health: 'healthcare',
  restaurant: 'entertainment',
  restaurants: 'entertainment',
  'food-dining': 'entertainment',
  contractor: 'home-services',
  'real-estate': 'construction',
  schools: 'education',
  beauty: 'shopping',
  'beauty-grooming': 'shopping',
};

export const DIRECTORY_BUSINESSES: PublicBusiness[] = [
  {
    id: 'dir-onsight',
    slug: 'onsight-eye-care-center',
    name: 'Onsight Eye Care Center',
    tagline: 'Precision Eye Care & Optical Diagnostics',
    category: 'Healthcare',
    categorySlug: 'healthcare',
    subCategory: 'Clinics & ENT',
    rating: 4.8,
    reviewCount: 89,
    description:
      'Specialist eye care and diagnostic centre in Lavington delivering comprehensive vision testing, paediatric optometry, and prescription eyewear.',
    aboutParagraphs: [
      'Onsight Eye Care Center is Nairobi’s trusted specialist eye and vision clinic, combining advanced digital diagnostics with compassionate patient care. Founded in 2015 by Dr. Amina Wanjiku, the clinic brings together a team of board-certified ophthalmologists and optometrists dedicated to preserving sight through precise, evidence-based treatment.',
      'We offer comprehensive care across the full spectrum of eye and ENT-adjacent wellness — from routine vision screening and prescription lenses to cataract consultations, contact lens fitting, and paediatric eye exams. Our consultation suites feature modern retinal imaging and optical equipment, ensuring accurate diagnosis and comfortable treatment outcomes.',
      'Whether you are scheduling a routine eye check, addressing digital eye strain, or seeking ongoing specialist care for your family, Onsight Eye Care Center delivers clinic-grade precision in a welcoming, modern environment.',
    ],
    location: 'Lavington, Nairobi',
    address: 'Valley Arcade, Gitanga Road, Lavington, Nairobi',
    county: 'Nairobi',
    website: 'onsighteyecare.co.ke',
    phone: '+254 722 345 678',
    whatsapp: '+254722345678',
    email: 'info@onsighteyecare.co.ke',
    hours: 'Mon – Sat · 8:00 AM – 6:00 PM',
    openNow: true,
    closeTime: '6:00 PM',
    hoursSchedule: DEFAULT_HOURS_WEEKDAY,
    image: '/images/tech-solutions.jpg',
    coverImage: '/images/tech-solutions.jpg',
    logoInitials: 'OE',
    logoBg: 'from-[#063a2f] to-[#0f172a]',
    photoCount: 6,
    featured: true,
    verified: true,
    services: ['Vision Screening', 'Prescription Eyewear', 'Paediatric Eye Care'],
    serviceItems: HEALTHCARE_SERVICES,
    reviews: SAMPLE_REVIEWS,
    ratingBreakdown: { 5: 70, 4: 12, 3: 4, 2: 2, 1: 1 },
    gallery: makeGallery('Onsight Eye Care Center', '/images/tech-solutions.jpg'),
  },
  {
    id: 'pub-glow',
    slug: 'glow-beauty-studio',
    name: 'Glow Beauty Studio',
    tagline: 'Modern Hair, Bridal & Botanical Care',
    category: 'Shopping',
    categorySlug: 'shopping',
    subCategory: 'Beauty & Grooming',
    rating: 4.9,
    reviewCount: 142,
    description:
      'Premier beauty salon in Westlands specialising in botanical hair treatments, soft glam bridal styling, and skincare consultations.',
    aboutParagraphs: [
      'Glow Beauty Studio is Westlands’ go-to sanctuary for modern haircare, bridal artistry, and botanical skincare. Our stylists combine healthy hair science with effortless contemporary styling so every client leaves feeling confident and radiant.',
      'We carefully select gentle, nourishing products suited to Kenya’s climate and diverse hair textures. From intimate bridal morning prep to quick lunch-hour manicures, every booking runs on schedule in a calm, sunlit space.',
    ],
    location: 'Westlands, Nairobi',
    address: 'The Oval Suites, Ring Road, Westlands, Nairobi',
    county: 'Nairobi',
    website: 'glowbeautystudio.co.ke',
    phone: '+254 722 418 902',
    whatsapp: '+254722418902',
    email: 'hello@glowbeautystudio.co.ke',
    hours: 'Mon – Sat · 8:30 AM – 7:00 PM',
    openNow: true,
    closeTime: '7:00 PM',
    hoursSchedule: DEFAULT_HOURS_WEEKDAY,
    image: '/images/glow-beauty.jpg',
    coverImage: '/images/glow-beauty.jpg',
    logoInitials: 'GB',
    logoBg: 'from-[#0c4a6e] to-[#00449e]',
    photoCount: 6,
    featured: true,
    verified: true,
    services: ['Bridal Styling', 'Botanical Keratin Treatment', 'Express Manicure & Pedicure'],
    serviceItems: BEAUTY_SERVICES,
    reviews: SAMPLE_REVIEWS,
    ratingBreakdown: { 5: 118, 4: 18, 3: 4, 2: 1, 1: 1 },
    gallery: makeGallery('Glow Beauty Studio', '/images/glow-beauty.jpg'),
  },
  {
    id: 'pub-taste',
    slug: 'taste-hub-restaurant',
    name: 'Taste Hub Restaurant',
    tagline: 'Wood-Fired Dining & Private Events',
    category: 'Restaurant',
    categorySlug: 'entertainment',
    subCategory: 'Restaurants & Dining',
    rating: 4.8,
    reviewCount: 98,
    description:
      'Contemporary Kenyan and continental dining lounge in Kilimani offering chef-crafted group menus, private corners, and artisanal drinks.',
    aboutParagraphs: [
      'Taste Hub Restaurant brings warm hospitality and wood-fired flavours to the heart of Kilimani. Our kitchen sources fresh seasonal produce from Kiambu and Naivasha farms daily to craft comforting Kenyan classics alongside modern continental plates.',
      'Whether you are hosting an executive lunch, celebrating a family milestone, or stopping by for weekend brunch with friends, our attentive team ensures memorable food and relaxed ambiance every single visit.',
    ],
    location: 'Kilimani, Nairobi',
    address: 'Argwings Kodhek Road, Kilimani, Nairobi',
    county: 'Nairobi',
    website: 'tastehub.co.ke',
    phone: '+254 711 504 221',
    whatsapp: '+254711504221',
    email: 'bookings@tastehub.co.ke',
    hours: 'Daily · 11:00 AM – 10:30 PM',
    openNow: true,
    closeTime: '10:30 PM',
    hoursSchedule: DEFAULT_HOURS_DAILY,
    image: '/images/taste-hub.jpg',
    coverImage: '/images/taste-hub.jpg',
    logoInitials: 'TH',
    logoBg: 'from-[#7c2d12] to-[#0f172a]',
    photoCount: 5,
    featured: true,
    verified: true,
    services: ['Private Dinner Reservations', 'Corporate Catering', 'Weekend Brunch Experience'],
    serviceItems: RESTAURANT_SERVICES,
    reviews: SAMPLE_REVIEWS,
    ratingBreakdown: { 5: 76, 4: 15, 3: 5, 2: 1, 1: 1 },
    gallery: makeGallery('Taste Hub Restaurant', '/images/taste-hub.jpg'),
  },
  {
    id: 'pub-tech',
    slug: 'tech-solutions-ltd',
    name: 'Tech Solutions Ltd',
    tagline: 'Cloud Infrastructure & Managed IT',
    category: 'Business Services',
    categorySlug: 'business-services',
    subCategory: 'IT & Cloud Services',
    rating: 4.9,
    reviewCount: 64,
    description:
      'Trusted enterprise IT partner helping Nairobi offices with secure cloud migration, structured networking, and fast on-site technical support.',
    aboutParagraphs: [
      'Tech Solutions Ltd empowers growing Kenyan businesses with dependable cloud architecture, office networking, and proactive cybersecurity. Based in Upper Hill, our certified engineers serve over 120 organisations across banking, logistics, and healthcare.',
      'We focus on clear communication, predictable monthly retainers, and rapid response times so your team stays productive without worrying about downtime.',
    ],
    location: 'Upper Hill, Nairobi',
    address: 'Britam Tower, Hospital Road, Upper Hill, Nairobi',
    county: 'Nairobi',
    website: 'techsolutions.co.ke',
    phone: '+254 733 912 400',
    whatsapp: '+254733912400',
    email: 'support@techsolutions.co.ke',
    hours: 'Mon – Fri · 8:00 AM – 6:00 PM',
    openNow: true,
    closeTime: '6:00 PM',
    hoursSchedule: DEFAULT_HOURS_WEEKDAY,
    image: '/images/tech-solutions.jpg',
    coverImage: '/images/tech-solutions.jpg',
    logoInitials: 'TS',
    logoBg: 'from-[#003170] to-[#0070cc]',
    photoCount: 4,
    featured: true,
    verified: true,
    services: ['Cloud Migration', 'Managed Office Wi-Fi', 'Cybersecurity Audits'],
    serviceItems: TECH_SERVICES,
    reviews: SAMPLE_REVIEWS,
    ratingBreakdown: { 5: 55, 4: 7, 3: 2, 2: 0, 1: 0 },
    gallery: makeGallery('Tech Solutions Ltd', '/images/tech-solutions.jpg'),
  },
  {
    id: 'pub-savannah',
    slug: 'savannah-health-clinic',
    name: 'Savannah Health Clinic',
    tagline: 'Family Medicine & Diagnostics',
    category: 'Healthcare',
    categorySlug: 'healthcare',
    subCategory: 'Clinics & ENT',
    rating: 4.7,
    reviewCount: 118,
    description:
      'Accredited outpatient medical centre providing general consultations, laboratory diagnostics, paediatrics, and preventive wellness checks.',
    aboutParagraphs: [
      'Savannah Health Clinic delivers accessible, patient-first outpatient care for families and professionals in Nyali and greater Mombasa. Our team spans family medicine, paediatrics, laboratory diagnostics, and pharmacy services under one roof.',
      'We accept major medical insurance covers and maintain extended evening and weekend hours so timely care is always within reach.',
    ],
    location: 'Nyali, Mombasa',
    address: 'Links Road, Nyali Centre, Mombasa',
    county: 'Mombasa',
    website: 'savannahhealth.co.ke',
    phone: '+254 720 331 045',
    whatsapp: '+254720331045',
    email: 'care@savannahhealth.co.ke',
    hours: 'Mon – Sun · 7:30 AM – 9:00 PM',
    openNow: true,
    closeTime: '9:00 PM',
    hoursSchedule: DEFAULT_HOURS_DAILY,
    image: '/images/tech-solutions.jpg',
    coverImage: '/images/tech-solutions.jpg',
    logoInitials: 'SH',
    logoBg: 'from-[#065f46] to-[#0f172a]',
    photoCount: 5,
    featured: true,
    verified: true,
    services: ['Specialist Consultations', 'Digital Lab Diagnostics', 'Child Immunisation'],
    serviceItems: HEALTHCARE_SERVICES,
    reviews: SAMPLE_REVIEWS,
    ratingBreakdown: { 5: 84, 4: 22, 3: 8, 2: 2, 1: 2 },
    gallery: makeGallery('Savannah Health Clinic', '/images/tech-solutions.jpg'),
  },
  {
    id: 'pub-ridge',
    slug: 'ridgeway-auto-care',
    name: 'Ridgeway Auto Care',
    tagline: 'Diagnostics, Servicing & Fleet Care',
    category: 'Automotive',
    categorySlug: 'automotive',
    subCategory: 'Repair & Diagnostics',
    rating: 4.8,
    reviewCount: 83,
    description:
      'Full-service mechanical workshop specialising in European and Japanese vehicles, computerised diagnostics, wheel alignment, and fleet maintenance.',
    aboutParagraphs: [
      'Ridgeway Auto Care is Nakuru’s trusted multi-brand service centre equipped with modern diagnostic scanners, genuine OEM parts sourcing, and experienced mechanics.',
      'We provide upfront estimates before every repair and keep digital service histories for both private car owners and commercial fleets.',
    ],
    location: 'Industrial Area, Nakuru',
    address: 'Printing House Road, Nakuru',
    county: 'Nakuru',
    website: 'ridgewayauto.co.ke',
    phone: '+254 798 112 764',
    whatsapp: '+254798112764',
    email: 'service@ridgewayauto.co.ke',
    hours: 'Mon – Sat · 8:00 AM – 5:30 PM',
    openNow: true,
    closeTime: '5:30 PM',
    hoursSchedule: DEFAULT_HOURS_WEEKDAY,
    image: '/images/taste-hub.jpg',
    coverImage: '/images/taste-hub.jpg',
    logoInitials: 'RA',
    logoBg: 'from-[#1e293b] to-[#0f172a]',
    photoCount: 3,
    featured: true,
    verified: true,
    services: ['Computerised Diagnostics', 'Full Vehicle Service', 'Fleet Maintenance Plans'],
    serviceItems: AUTO_SERVICES,
    reviews: SAMPLE_REVIEWS,
    ratingBreakdown: { 5: 62, 4: 14, 3: 5, 2: 1, 1: 1 },
    gallery: makeGallery('Ridgeway Auto Care', '/images/taste-hub.jpg'),
  },
  {
    id: 'pub-lakeside',
    slug: 'lakeside-legal-chambers',
    name: 'Lakeside Legal Chambers',
    tagline: 'Corporate, Property & Conveyancing',
    category: 'Legal',
    categorySlug: 'legal',
    subCategory: 'Corporate & Commercial',
    rating: 4.9,
    reviewCount: 51,
    description:
      'Client-focused law firm advising SMEs, landlords, and growing startups on commercial contracts, land transfers, and regulatory compliance.',
    aboutParagraphs: [
      'Lakeside Legal Chambers serves individuals, property investors, and enterprises across the Lake Region from our Milimani offices in Kisumu.',
      'Our advocates deliver pragmatic legal counsel grounded in Kenyan commercial and property law, with clear timelines and fixed-fee clarity for standard transactions.',
    ],
    location: 'Milimani, Kisumu',
    address: 'Tom Mboya Drive, Milimani, Kisumu',
    county: 'Kisumu',
    website: 'lakesidelegal.co.ke',
    phone: '+254 724 880 319',
    whatsapp: '+254724880319',
    email: 'chambers@lakesidelegal.co.ke',
    hours: 'Mon – Fri · 8:30 AM – 5:00 PM',
    openNow: true,
    closeTime: '5:00 PM',
    hoursSchedule: DEFAULT_HOURS_WEEKDAY,
    image: '/images/glow-beauty.jpg',
    coverImage: '/images/glow-beauty.jpg',
    logoInitials: 'LL',
    logoBg: 'from-[#312e81] to-[#1e1b4b]',
    photoCount: 3,
    verified: true,
    services: ['Property Conveyancing', 'Company Registration', 'Commercial Contracts'],
    serviceItems: LEGAL_SERVICES,
    reviews: SAMPLE_REVIEWS,
    ratingBreakdown: { 5: 44, 4: 5, 3: 2, 2: 0, 1: 0 },
    gallery: makeGallery('Lakeside Legal Chambers', '/images/glow-beauty.jpg'),
  },
  {
    id: 'dir-afyacare',
    slug: 'afyacare-family-pharmacy',
    name: 'AfyaCare Family Pharmacy',
    tagline: '24-Hour Prescriptions & Wellness Supplies',
    category: 'Healthcare',
    categorySlug: 'healthcare',
    subCategory: 'Pharmacies',
    rating: 4.8,
    reviewCount: 74,
    description:
      'Licensed community pharmacy offering genuine medications, dermatology products, blood pressure monitoring, and express Nairobi delivery.',
    aboutParagraphs: [
      'AfyaCare Family Pharmacy combines strict cold-chain quality standards with warm neighbourhood service. Our licensed pharmacists review every prescription and advise families on safe dosing and wellness supplements.',
    ],
    location: 'Kahawa, Nairobi',
    address: 'Thika Road Mall Annex, Kahawa, Nairobi',
    county: 'Nairobi',
    website: 'afyacarepharmacy.co.ke',
    phone: '+254 714 220 889',
    whatsapp: '+254714220889',
    email: 'dispensary@afyacarepharmacy.co.ke',
    hours: 'Daily · 7:00 AM – 10:00 PM',
    openNow: true,
    closeTime: '10:00 PM',
    hoursSchedule: DEFAULT_HOURS_DAILY,
    image: '/images/glow-beauty.jpg',
    coverImage: '/images/glow-beauty.jpg',
    logoInitials: 'AC',
    logoBg: 'from-[#047857] to-[#064e3b]',
    photoCount: 4,
    featured: true,
    verified: true,
    services: ['Prescription Refills', 'Wellness Supplements', 'Blood Pressure Screening'],
    serviceItems: HEALTHCARE_SERVICES.slice(0, 6),
    reviews: SAMPLE_REVIEWS,
    ratingBreakdown: { 5: 58, 4: 11, 3: 3, 2: 1, 1: 1 },
    gallery: makeGallery('AfyaCare Family Pharmacy', '/images/glow-beauty.jpg'),
  },
  {
    id: 'dir-kilimani-physio',
    slug: 'kilimani-physio-rehab',
    name: 'Kilimani Physio & Rehab',
    tagline: 'Sports Recovery & Spine Therapy',
    category: 'Healthcare',
    categorySlug: 'healthcare',
    subCategory: 'Physiotherapy',
    rating: 4.9,
    reviewCount: 62,
    description:
      'Evidence-based physiotherapy studio treating sports injuries, back pain, and post-operative rehabilitation with personalised exercise plans.',
    aboutParagraphs: [
      'Kilimani Physio & Rehab helps runners, office professionals, and post-surgery patients regain pain-free mobility through hands-on manual therapy and structured strength progressions.',
    ],
    location: 'Kilimani, Nairobi',
    address: 'Wood Avenue Plaza, Kilimani, Nairobi',
    county: 'Nairobi',
    website: 'kilimaniphysio.co.ke',
    phone: '+254 726 441 903',
    whatsapp: '+254726441903',
    email: 'book@kilimaniphysio.co.ke',
    hours: 'Mon – Sat · 7:30 AM – 6:30 PM',
    openNow: true,
    closeTime: '6:30 PM',
    hoursSchedule: DEFAULT_HOURS_WEEKDAY,
    image: '/images/taste-hub.jpg',
    coverImage: '/images/taste-hub.jpg',
    logoInitials: 'KP',
    logoBg: 'from-[#0369a1] to-[#0c4a6e]',
    photoCount: 3,
    featured: true,
    verified: true,
    services: ['Manual Therapy', 'Sports Injury Rehab', 'Ergonomic Assessments'],
    serviceItems: HEALTHCARE_SERVICES.slice(0, 6),
    reviews: SAMPLE_REVIEWS,
    ratingBreakdown: { 5: 53, 4: 7, 3: 2, 2: 0, 1: 0 },
    gallery: makeGallery('Kilimani Physio & Rehab', '/images/taste-hub.jpg'),
  },
  {
    id: 'dir-rift-diagnostics',
    slug: 'rift-valley-diagnostics',
    name: 'Rift Valley Diagnostics',
    tagline: 'Digital Imaging & Pathology Lab',
    category: 'Healthcare',
    categorySlug: 'healthcare',
    subCategory: 'Medical Supplies',
    rating: 4.6,
    reviewCount: 47,
    description:
      'Modern laboratory and ultrasound centre in Eldoret delivering accurate blood chemistry, X-ray imaging, and corporate medical checks.',
    aboutParagraphs: [
      'Rift Valley Diagnostics partners with clinics and employers across Uasin Gishu to provide rapid, quality-assured laboratory and imaging reports.',
    ],
    location: 'Elgon View, Eldoret',
    address: 'Kenyatta Street, Eldoret',
    county: 'Eldoret',
    website: 'rvdiagnostics.co.ke',
    phone: '+254 721 678 234',
    whatsapp: '+254721678234',
    email: 'results@rvdiagnostics.co.ke',
    hours: 'Mon – Sat · 7:30 AM – 6:00 PM',
    openNow: true,
    closeTime: '6:00 PM',
    hoursSchedule: DEFAULT_HOURS_WEEKDAY,
    image: '/images/tech-solutions.jpg',
    coverImage: '/images/tech-solutions.jpg',
    logoInitials: 'RV',
    logoBg: 'from-[#1e3a8a] to-[#0f172a]',
    photoCount: 3,
    featured: false,
    verified: true,
    services: ['Ultrasound Imaging', 'Blood Panels', 'Pre-Employment Medicals'],
    serviceItems: HEALTHCARE_SERVICES.slice(0, 6),
    reviews: SAMPLE_REVIEWS,
    ratingBreakdown: { 5: 32, 4: 10, 3: 3, 2: 1, 1: 1 },
    gallery: makeGallery('Rift Valley Diagnostics', '/images/tech-solutions.jpg'),
  },
  {
    id: 'dir-serenity-wellness',
    slug: 'serenity-spa-wellness',
    name: 'Serenity Spa & Wellness',
    tagline: 'Holistic Massage, Sauna & Recovery',
    category: 'Healthcare',
    categorySlug: 'healthcare',
    subCategory: 'Wellness & Spa',
    rating: 4.9,
    reviewCount: 91,
    description:
      'Tranquil wellness retreat offering therapeutic deep tissue massage, aromatherapy facials, and hydrotherapy recovery packages.',
    aboutParagraphs: [
      'Serenity Spa & Wellness is designed as a restorative pause from busy city life. Our certified therapists customise every session to melt tension and support deep rest.',
    ],
    location: 'Karen, Nairobi',
    address: 'Karen Hub Road, Nairobi',
    county: 'Nairobi',
    website: 'serenitywellness.co.ke',
    phone: '+254 700 842 119',
    whatsapp: '+254700842119',
    email: 'hello@serenitywellness.co.ke',
    hours: 'Tue – Sun · 9:00 AM – 8:00 PM',
    openNow: true,
    closeTime: '8:00 PM',
    hoursSchedule: DEFAULT_HOURS_DAILY,
    image: '/images/glow-beauty.jpg',
    coverImage: '/images/glow-beauty.jpg',
    logoInitials: 'SS',
    logoBg: 'from-[#065f46] to-[#047857]',
    photoCount: 5,
    featured: true,
    verified: true,
    services: ['Deep Tissue Massage', 'Aromatherapy Facial', 'Sauna & Steam'],
    serviceItems: BEAUTY_SERVICES,
    reviews: SAMPLE_REVIEWS,
    ratingBreakdown: { 5: 76, 4: 11, 3: 3, 2: 1, 1: 0 },
    gallery: makeGallery('Serenity Spa & Wellness', '/images/glow-beauty.jpg'),
  },
  {
    id: 'dir-nairobi-dental',
    slug: 'karen-smile-dental-studio',
    name: 'Karen Smile Dental Studio',
    tagline: 'Cosmetic, Paediatric & Family Dentistry',
    category: 'Healthcare',
    categorySlug: 'healthcare',
    subCategory: 'Clinics & ENT',
    rating: 4.8,
    reviewCount: 105,
    description:
      'Modern dental practice specialising in painless root canals, clear aligners, teeth whitening, and gentle children’s dentistry.',
    aboutParagraphs: [
      'Karen Smile Dental Studio combines digital X-rays, calm interiors, and experienced dental surgeons to make routine check-ups and cosmetic smiles stress-free.',
    ],
    location: 'Karen, Nairobi',
    address: 'Crossroads Complex, Karen, Nairobi',
    county: 'Nairobi',
    website: 'karensmile.co.ke',
    phone: '+254 725 330 912',
    whatsapp: '+254725330912',
    email: 'appointments@karensmile.co.ke',
    hours: 'Mon – Sat · 8:30 AM – 5:30 PM',
    openNow: false,
    closeTime: '5:30 PM',
    hoursSchedule: DEFAULT_HOURS_WEEKDAY,
    image: '/images/taste-hub.jpg',
    coverImage: '/images/taste-hub.jpg',
    logoInitials: 'KS',
    logoBg: 'from-[#00449e] to-[#0891b2]',
    photoCount: 4,
    featured: true,
    verified: true,
    services: ['Teeth Whitening', 'Clear Aligners', 'Family Dental Exams'],
    serviceItems: HEALTHCARE_SERVICES.slice(0, 6),
    reviews: SAMPLE_REVIEWS,
    ratingBreakdown: { 5: 81, 4: 17, 3: 5, 2: 1, 1: 1 },
    gallery: makeGallery('Karen Smile Dental Studio', '/images/taste-hub.jpg'),
  },
  {
    id: 'dir-kisumu-safety',
    slug: 'lakeview-safety-training',
    name: 'Lakeview Safety Training',
    tagline: 'OSHA Audits, First Aid & Fire Drills',
    category: 'Healthcare',
    categorySlug: 'healthcare',
    subCategory: 'Occupational Safety',
    rating: 4.7,
    reviewCount: 38,
    description:
      'DOSHS-accredited occupational safety consultants offering workplace risk audits, certified first-aid courses, and fire marshal training.',
    aboutParagraphs: [
      'Lakeview Safety Training equips factories, schools, and offices across Western Kenya with compliant safety programs and hands-on emergency response drills.',
    ],
    location: 'Kibos Road, Kisumu',
    address: 'Mega City Annex, Kisumu',
    county: 'Kisumu',
    website: 'lakeviewsafety.co.ke',
    phone: '+254 732 451 670',
    whatsapp: '+254732451670',
    email: 'training@lakeviewsafety.co.ke',
    hours: 'Mon – Fri · 8:00 AM – 5:00 PM',
    openNow: true,
    closeTime: '5:00 PM',
    hoursSchedule: DEFAULT_HOURS_WEEKDAY,
    image: '/images/tech-solutions.jpg',
    coverImage: '/images/tech-solutions.jpg',
    logoInitials: 'LS',
    logoBg: 'from-[#b45309] to-[#78350f]',
    photoCount: 3,
    featured: false,
    verified: true,
    services: ['First Aid Training', 'Fire Safety Audits', 'DOSHS Compliance'],
    serviceItems: HEALTHCARE_SERVICES.slice(0, 5),
    reviews: SAMPLE_REVIEWS,
    ratingBreakdown: { 5: 25, 4: 9, 3: 3, 2: 1, 1: 0 },
    gallery: makeGallery('Lakeview Safety Training', '/images/tech-solutions.jpg'),
  },
  {
    id: 'dir-kericho-hygiene',
    slug: 'highland-hygiene-services',
    name: 'Highland Hygiene Services',
    tagline: 'Clinical Disinfection & Medical Waste',
    category: 'Healthcare',
    categorySlug: 'healthcare',
    subCategory: 'Hygiene Services',
    rating: 4.6,
    reviewCount: 29,
    description:
      'Dedicated clinical sanitation, deep disinfection, and compliant waste management services for hospitals, labs, and commercial offices.',
    aboutParagraphs: [
      'Highland Hygiene Services maintains strict infection-control standards for healthcare facilities and food processors across Kericho and the South Rift.',
    ],
    location: 'Town Centre, Kericho',
    address: 'Temple Road, Kericho',
    county: 'Kericho',
    website: 'highlandhygiene.co.ke',
    phone: '+254 717 903 412',
    whatsapp: '+254717903412',
    email: 'ops@highlandhygiene.co.ke',
    hours: 'Mon – Sat · 7:30 AM – 5:30 PM',
    openNow: true,
    closeTime: '5:30 PM',
    hoursSchedule: DEFAULT_HOURS_WEEKDAY,
    image: '/images/taste-hub.jpg',
    coverImage: '/images/taste-hub.jpg',
    logoInitials: 'HH',
    logoBg: 'from-[#0f766e] to-[#115e59]',
    photoCount: 3,
    featured: false,
    verified: false,
    services: ['Hospital Deep Cleaning', 'Fumigation', 'Washroom Hygiene'],
    serviceItems: HEALTHCARE_SERVICES.slice(0, 4),
    reviews: SAMPLE_REVIEWS,
    ratingBreakdown: { 5: 19, 4: 6, 3: 3, 2: 1, 1: 0 },
    gallery: makeGallery('Highland Hygiene Services', '/images/taste-hub.jpg'),
  },
  {
    id: 'dir-nakuru-ent',
    slug: 'menengai-ent-clinic',
    name: 'Menengai ENT & Hearing Clinic',
    tagline: 'Audiometry, Sinus & Paediatric ENT',
    category: 'Healthcare',
    categorySlug: 'healthcare',
    subCategory: 'Clinics & ENT',
    rating: 4.9,
    reviewCount: 68,
    description:
      'Specialist ear, nose, and throat clinic providing hearing assessments, allergy testing, and endoscopic consultations in Nakuru.',
    aboutParagraphs: [
      'Menengai ENT & Hearing Clinic serves patients from Nakuru, Naivasha, and Laikipia with focused specialist diagnostics and thoughtful follow-up care.',
    ],
    location: 'Milimani, Nakuru',
    address: 'Oginga Odinga Road, Nakuru',
    county: 'Nakuru',
    website: 'menengaient.co.ke',
    phone: '+254 723 891 405',
    whatsapp: '+254723891405',
    email: 'desk@menengaient.co.ke',
    hours: 'Mon – Fri · 8:00 AM – 5:30 PM',
    openNow: true,
    closeTime: '5:30 PM',
    hoursSchedule: DEFAULT_HOURS_WEEKDAY,
    image: '/images/tech-solutions.jpg',
    coverImage: '/images/tech-solutions.jpg',
    logoInitials: 'ME',
    logoBg: 'from-[#0f172a] to-[#00449e]',
    photoCount: 4,
    featured: true,
    verified: true,
    services: ['Hearing Assessments', 'Sinus Consultations', 'Allergy Testing'],
    serviceItems: HEALTHCARE_SERVICES.slice(0, 6),
    reviews: SAMPLE_REVIEWS,
    ratingBreakdown: { 5: 57, 4: 8, 3: 2, 2: 1, 1: 0 },
    gallery: makeGallery('Menengai ENT & Hearing Clinic', '/images/tech-solutions.jpg'),
  },
];

export const POPULAR_BUSINESSES: PublicBusiness[] = [
  DIRECTORY_BUSINESSES.find((b) => b.slug === 'glow-beauty-studio')!,
  DIRECTORY_BUSINESSES.find((b) => b.slug === 'taste-hub-restaurant')!,
  DIRECTORY_BUSINESSES.find((b) => b.slug === 'tech-solutions-ltd')!,
  DIRECTORY_BUSINESSES.find((b) => b.slug === 'savannah-health-clinic')!,
  DIRECTORY_BUSINESSES.find((b) => b.slug === 'ridgeway-auto-care')!,
  DIRECTORY_BUSINESSES.find((b) => b.slug === 'lakeside-legal-chambers')!,
];

export const FEATURED_BUSINESSES: PublicBusiness[] = [
  DIRECTORY_BUSINESSES.find((b) => b.slug === 'glow-beauty-studio')!,
  DIRECTORY_BUSINESSES.find((b) => b.slug === 'taste-hub-restaurant')!,
  DIRECTORY_BUSINESSES.find((b) => b.slug === 'tech-solutions-ltd')!,
  DIRECTORY_BUSINESSES.find((b) => b.slug === 'onsight-eye-care-center')!,
];

export function resolveCategorySlug(rawSlug: string): string {
  const normalized = rawSlug.trim().toLowerCase();
  return CATEGORY_ALIASES[normalized] || normalized;
}

export function getCategoryBySlug(rawSlug: string): DirectoryCategory {
  const slug = resolveCategorySlug(rawSlug);
  if (slug === 'healthcare') return HEALTHCARE_CATEGORY;
  return (
    ALL_BUSINESS_CATEGORIES.find((c) => c.slug === slug) || HEALTHCARE_CATEGORY
  );
}

export function getBusinessBySlug(slug: string): PublicBusiness {
  return (
    DIRECTORY_BUSINESSES.find((b) => b.slug === slug) || DIRECTORY_BUSINESSES[0]
  );
}

export function getBusinessesByCategory(rawSlug: string): PublicBusiness[] {
  const slug = resolveCategorySlug(rawSlug);
  const exact = DIRECTORY_BUSINESSES.filter((b) => b.categorySlug === slug);
  if (exact.length >= 6) return exact;
  // Blend related businesses so every category listing feels full and authentic
  const rest = DIRECTORY_BUSINESSES.filter((b) => b.categorySlug !== slug);
  return [...exact, ...rest].slice(0, Math.max(9, exact.length));
}

export function getSimilarBusinesses(biz: PublicBusiness): PublicBusiness[] {
  const sameCat = DIRECTORY_BUSINESSES.filter(
    (b) => b.slug !== biz.slug && b.categorySlug === biz.categorySlug
  );
  const others = DIRECTORY_BUSINESSES.filter(
    (b) => b.slug !== biz.slug && b.categorySlug !== biz.categorySlug
  );
  return [...sameCat, ...others].slice(0, 4);
}

export const KENYA_COUNTY_STATS: CountyCount[] = [
  { name: 'Nairobi', count: '59.8k' },
  { name: 'Mombasa', count: '18.4k' },
  { name: 'Kisumu', count: '9.2k' },
  { name: 'Nakuru', count: '11.6k' },
  { name: 'Kiambu', count: '14.3k' },
  { name: 'Uasin Gishu', count: '7.5k' },
  { name: 'Machakos', count: '5.8k' },
  { name: 'Kajiado', count: '6.1k' },
  { name: "Murang'a", count: '3.9k' },
  { name: 'Nyeri', count: '4.4k' },
  { name: 'Kakamega', count: '5.1k' },
  { name: 'Bungoma', count: '3.6k' },
  { name: 'Meru', count: '4.8k' },
  { name: 'Kilifi', count: '4.2k' },
  { name: 'Nyandarua', count: '2.7k' },
  { name: 'Laikipia', count: '3.1k' },
  { name: 'Embu', count: '2.9k' },
  { name: 'Kericho', count: '3.3k' },
  { name: 'Kisii', count: '4.0k' },
  { name: 'Kwale', count: '2.4k' },
];

export function countyToSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/'/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function parseCountString(countStr: string): number {
  const clean = countStr.toLowerCase().trim();
  if (clean.endsWith('k')) {
    return Math.round(parseFloat(clean.replace('k', '')) * 1000);
  }
  const num = parseInt(clean.replace(/[^0-9]/g, ''), 10);
  return Number.isFinite(num) ? num : 2400;
}

const EXTRA_COUNTIES: CountyCount[] = [
  { name: 'Naivasha', count: '3.4k' },
  { name: 'Kitui', count: '2.6k' },
  { name: 'Malindi', count: '2.8k' },
  { name: 'Mandera', count: '1.2k' },
  { name: 'Kirinyaga', count: '3.2k' },
  { name: 'Narok', count: '2.9k' },
  { name: 'Eldoret', count: '7.5k' },
];

export function getCountyBySlug(rawSlug: string): {
  name: string;
  slug: string;
  countLabel: string;
  totalCount: number;
} {
  const slug = countyToSlug(decodeURIComponent(rawSlug));
  const found = [...KENYA_COUNTY_STATS, ...EXTRA_COUNTIES].find(
    (c) => countyToSlug(c.name) === slug
  );
  if (found) {
    return {
      name: found.name,
      slug: countyToSlug(found.name),
      countLabel: found.count,
      totalCount: parseCountString(found.count),
    };
  }
  const fallbackName = slug
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
  return {
    name: fallbackName || 'Nairobi',
    slug: slug || 'nairobi',
    countLabel: '14.2k',
    totalCount: 14210,
  };
}

export function getBusinessesByCounty(rawSlug: string): {
  items: PublicBusiness[];
  exactCount: number;
} {
  const county = getCountyBySlug(rawSlug);
  const needle = county.name.toLowerCase();
  const exact = DIRECTORY_BUSINESSES.filter(
    (b) =>
      b.county.toLowerCase() === needle ||
      b.location.toLowerCase().includes(needle) ||
      (needle === 'uasin gishu' && b.county.toLowerCase() === 'eldoret')
  );
  if (exact.length >= 9) {
    return { items: exact, exactCount: exact.length };
  }
  const rest = DIRECTORY_BUSINESSES.filter((b) => !exact.some((e) => e.id === b.id));
  const padded = [...exact, ...rest].slice(0, 12);
  return { items: padded, exactCount: exact.length };
}

export const HOME_PRICING_PLANS = [
  {
    id: 'Starter',
    tagline: 'Ideal for small businesses getting started.',
    monthlyPrice: 50,
    featured: false,
    features: [
      'Up to 3 Verified Business listing',
      'Basic profile view chart',
      '3 Business Portfolio Gallery',
      'Customer enquiry inbox',
      '30 days Business analytics',
      '1 Team member',
      '0 Featured listing',
      'Business Website',
    ],
  },
  {
    id: 'Growth',
    tagline: 'For growing local brands',
    monthlyPrice: 500,
    featured: true,
    features: [
      'Up to 10 Verified Business listing',
      'Advanced profile view chart',
      '10 Business Portfolio Gallery',
      'Direct whatsapp & booking link',
      '90 days performance analytics',
      'Add on Featured listing',
      'Priority approval & search placements',
      'Business website & Email setup',
    ],
  },
  {
    id: 'Business',
    tagline: 'For multi-branch teams',
    monthlyPrice: 1500,
    featured: false,
    features: [
      'Unlimited Verified Business listing',
      'Advanced profile view chart',
      '20 Business Portfolio Gallery',
      'Dedicated onboarding support',
      'Quarterly visibility audit',
      'Unlimited Featured listing',
      '5 Team members access & roles',
      'Business website & Email setup',
    ],
  },
];

export const HOME_FAQS = [
  {
    q: 'How do I list my business?',
    a: 'Select List Your Business and follow our guided five-step onboarding wizard to add your business information, hours, services, photos, and digital readiness check.',
  },
  {
    q: 'What information can I include in my listing?',
    a: 'You can showcase your logo, cover photo, business description, operating hours, priced services, gallery photos, county location, phone, WhatsApp, email, and social media links.',
  },
  {
    q: 'Can I update my business information?',
    a: 'Yes. Sign in to your BiznaMtaani business dashboard anytime to edit your profile, manage services, adjust operating hours, or update your gallery photos.',
  },
  {
    q: 'What does verification mean?',
    a: 'A blue verification check indicates that our moderation team has reviewed the business details, location, and contact information so customers can reach out with confidence.',
  },
  {
    q: 'How long does approval take?',
    a: 'Most submitted listings are reviewed within 24 business hours. Complete profiles with clear cover imagery and accurate contact numbers are approved fastest.',
  },
  {
    q: 'Can I manage multiple businesses under one account?',
    a: 'Yes. Depending on your subscription plan, you can list and manage multiple businesses or branches across Kenya from a single workspace.',
  },
  {
    q: 'Can customers review my business?',
    a: 'Yes. Verified customers can leave ratings and written reviews on your public listing, and you can reply directly from your business dashboard.',
  },
];
