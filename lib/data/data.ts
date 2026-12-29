import {
  ActivityItem,
  BillingRecord,
  Business,
  BusinessEnquiry,
  CustomerReview,
  Enquiry,
  NotificationItem,
  PerformancePoint,
  ReadinessTask,
  TimeRange,
  WorkspaceSettings,
} from './types';

export const DEFAULT_SETTINGS: WorkspaceSettings = {
  ownerFirstName: 'Victor',
  studioName: 'System Studio',
  email: 'victor@systemstudio.co.ke',
  phone: '+254 712 345 678',
  location: 'Nairobi, Kenya',
  emailAlerts: true,
  enquiryAlerts: true,
  weeklyDigest: true,
  plan: 'Free trial',
};

export const INITIAL_BUSINESSES: Business[] = [
  {
    id: 'glow-beauty',
    name: 'Glow Beauty Studio',
    category: 'Beauty & Personal Care',
    location: 'Westlands, Nairobi',
    status: 'published',
    image: '/images/glow-beauty.jpg',
    monogram: 'g.',
    monogramStyle: 'serif',
    views: 1842,
    clicks: 426,
    enquiries: 18,
    phone: '+254 720 412 889',
    email: 'hello@glowbeautystudio.co.ke',
    website: 'glowbeautystudio.co.ke',
    description:
      'Contemporary hair, scalp, and skincare studio offering precision cuts, botanical treatments, and bridal styling in the heart of Westlands.',
    hours: 'Tue – Sun · 9:00 AM – 7:30 PM',
    tasks: [
      { id: 'gb-1', label: 'Add high-resolution interior photos', weight: 20, completed: true },
      { id: 'gb-2', label: 'Verify business phone & WhatsApp', weight: 15, completed: true },
      { id: 'gb-3', label: 'Publish full service price list', weight: 20, completed: true },
      { id: 'gb-4', label: 'Set operating hours & booking link', weight: 15, completed: true },
      { id: 'gb-5', label: 'Respond to recent customer reviews', weight: 15, completed: true },
      { id: 'gb-6', label: 'Connect Instagram gallery feed', weight: 15, completed: false },
    ],
  },
  {
    id: 'taste-hub',
    name: 'Taste Hub Restaurant',
    category: 'Food & Hospitality',
    location: 'Kilimani, Nairobi',
    status: 'pending',
    image: '/images/taste-hub.jpg',
    monogram: 'th',
    monogramStyle: 'bold',
    views: 0,
    clicks: 0,
    enquiries: 6,
    footerNote: "We're reviewing your listing",
    phone: '+254 711 890 234',
    email: 'reservations@tastehub.co.ke',
    website: 'tastehub.co.ke',
    description:
      'Modern East African bistro and dining lounge combining wood-fired seasonal plates with craft mocktails and private group tables.',
    hours: 'Daily · 11:30 AM – 10:30 PM',
    tasks: [
      { id: 'th-1', label: 'Upload dining room photography', weight: 20, completed: true },
      { id: 'th-2', label: 'Add location pin & directions', weight: 15, completed: true },
      { id: 'th-3', label: 'Submit menu PDF & allergen notes', weight: 15, completed: true },
      { id: 'th-4', label: 'Confirm kitchen health permit', weight: 15, completed: true },
      { id: 'th-5', label: 'Enable table reservation requests', weight: 20, completed: false },
      { id: 'th-6', label: 'Add delivery partner links', weight: 15, completed: false },
    ],
  },
  {
    id: 'tech-solutions',
    name: 'Tech Solutions Ltd',
    category: 'Technology & IT',
    location: 'Upper Hill, Nairobi',
    status: 'inactive',
    image: '/images/tech-solutions.jpg',
    monogramStyle: 'icon',
    views: 0,
    clicks: 0,
    enquiries: 0,
    footerNote: 'Your next big thing starts here',
    phone: '+254 700 554 112',
    email: 'info@techsolutions.co.ke',
    website: 'techsolutions.co.ke',
    description:
      'Managed IT support, cloud workspace migration, and network security consulting tailored for growing Kenyan SMEs.',
    hours: 'Mon – Fri · 8:00 AM – 5:30 PM',
    tasks: [
      { id: 'ts-1', label: 'Add workspace cover image', weight: 20, completed: true },
      { id: 'ts-2', label: 'Write clear service overview', weight: 20, completed: false },
      { id: 'ts-3', label: 'Add business contact email & phone', weight: 15, completed: false },
      { id: 'ts-4', label: 'Upload company logo mark', weight: 15, completed: false },
      { id: 'ts-5', label: 'List core IT packages & pricing', weight: 15, completed: false },
      { id: 'ts-6', label: 'Verify Upper Hill office address', weight: 15, completed: false },
    ],
  },
];

export const DEFAULT_NEW_TASKS: ReadinessTask[] = [
  { id: 'n-1', label: 'Upload cover photography', weight: 20, completed: true },
  { id: 'n-2', label: 'Complete business description', weight: 20, completed: false },
  { id: 'n-3', label: 'Verify contact phone & email', weight: 15, completed: true },
  { id: 'n-4', label: 'Add opening hours', weight: 15, completed: false },
  { id: 'n-5', label: 'Publish service or product list', weight: 15, completed: false },
  { id: 'n-6', label: 'Submit listing for verification', weight: 15, completed: false },
];

export const INITIAL_ACTIVITIES: ActivityItem[] = [
  {
    id: 'act-1',
    title: 'Glow Beauty Studio is now live',
    timestamp: '2h ago',
    tone: 'green',
    icon: 'check',
    detail: 'Your listing passed verification and is visible in Westlands search results.',
  },
  {
    id: 'act-2',
    title: 'You added Tech Solutions Ltd',
    timestamp: 'May 19, 2026',
    tone: 'blue',
    icon: 'store',
    detail: 'Draft created under Technology & IT in Upper Hill, Nairobi.',
  },
  {
    id: 'act-3',
    title: '2 new message in your inbox',
    timestamp: '23h ago',
    tone: 'cyan',
    icon: 'message',
    detail: 'Customers asked about bridal hair packages and Friday group bookings.',
  },
  {
    id: 'act-4',
    title: 'Taste Hub submitted for review',
    timestamp: '4h ago',
    tone: 'amber',
    icon: 'clock',
    detail: 'Our team is checking your menu details and location pin.',
  },
  {
    id: 'act-5',
    title: 'Complete profile boost visibility',
    timestamp: '2d ago',
    tone: 'amber',
    icon: 'info',
    detail: 'Businesses above 80% readiness receive up to 3× more local enquiries.',
  },
];

export const PERFORMANCE_DATA: Record<TimeRange, PerformancePoint[]> = {
  '30d': [
    { date: 'May 1', views: 18, enquiries: 0 },
    { date: 'May 3', views: 26, enquiries: 1 },
    { date: 'May 5', views: 20, enquiries: 0 },
    { date: 'May 7', views: 44, enquiries: 1 },
    { date: 'May 9', views: 78, enquiries: 1 },
    { date: 'May 11', views: 108, enquiries: 2 },
    { date: 'May 12', views: 62, enquiries: 0 },
    { date: 'May 14', views: 152, enquiries: 2 },
    { date: 'May 16', views: 88, enquiries: 1 },
    { date: 'May 17', views: 66, enquiries: 1 },
    { date: 'May 19', views: 140, enquiries: 3 },
    { date: 'May 21', views: 40, enquiries: 1 },
    { date: 'May 23', views: 120, enquiries: 2 },
    { date: 'May 25', views: 156, enquiries: 3 },
    { date: 'May 27', views: 54, enquiries: 1 },
    { date: 'May 28', views: 144, enquiries: 3 },
    { date: 'May 30', views: 24, enquiries: 1 },
  ],
  '7d': [
    { date: 'May 24', views: 68, enquiries: 1 },
    { date: 'May 25', views: 112, enquiries: 2 },
    { date: 'May 26', views: 94, enquiries: 1 },
    { date: 'May 27', views: 148, enquiries: 3 },
    { date: 'May 28', views: 126, enquiries: 2 },
    { date: 'May 29', views: 162, enquiries: 3 },
    { date: 'May 30', views: 92, enquiries: 1 },
  ],
  '90d': [
    { date: 'Mar 1', views: 210, enquiries: 3 },
    { date: 'Mar 15', views: 340, enquiries: 5 },
    { date: 'Mar 30', views: 290, enquiries: 4 },
    { date: 'Apr 14', views: 520, enquiries: 8 },
    { date: 'Apr 28', views: 460, enquiries: 6 },
    { date: 'May 12', views: 690, enquiries: 10 },
    { date: 'May 21', views: 540, enquiries: 7 },
    { date: 'May 30', views: 780, enquiries: 12 },
  ],
};

export const RANGE_LABELS: Record<TimeRange, string> = {
  '7d': 'Last 7 days',
  '30d': 'Last 30 days',
  '90d': 'Last 90 days',
};

export const RANGE_TOTAL_VIEWS: Record<TimeRange, number> = {
  '7d': 802,
  '30d': 1842,
  '90d': 3830,
};

export const INITIAL_ENQUIRIES: Enquiry[] = [
  {
    id: 'enq-1',
    customerName: 'Amina Wanjiku',
    customerEmail: 'amina.w@gmail.com',
    businessId: 'glow-beauty',
    businessName: 'Glow Beauty Studio',
    subject: 'Bridal styling availability for June',
    preview: 'Hi, do you have morning slots open on June 14 for a bridal party of 4?',
    time: '2h ago',
    unread: true,
    messages: [
      {
        id: 'm1',
        sender: 'customer',
        text: 'Hi! Do you have morning slots open on June 14 for a bridal party of 4? We would love hair styling and soft glam makeup.',
        time: '10:14 AM',
      },
    ],
  },
  {
    id: 'enq-2',
    customerName: 'Brian Ochieng',
    customerEmail: 'b.ochieng@outlook.com',
    businessId: 'taste-hub',
    businessName: 'Taste Hub Restaurant',
    subject: 'Private dinner booking for 14 guests',
    preview: 'Hello, can we reserve the main dining corner this Friday around 7 PM?',
    time: '5h ago',
    unread: true,
    messages: [
      {
        id: 'm2',
        sender: 'customer',
        text: 'Hello Taste Hub team, can we reserve the main dining corner this Friday around 7:00 PM for a birthday dinner of 14 guests?',
        time: 'Yesterday, 6:40 PM',
      },
    ],
  },
  {
    id: 'enq-3',
    customerName: 'Claire Muthoni',
    customerEmail: 'claire@savannahcraft.co.ke',
    businessId: 'glow-beauty',
    businessName: 'Glow Beauty Studio',
    subject: 'Botanical keratin treatment pricing',
    preview: 'Good afternoon, how long does the botanical keratin session usually take?',
    time: '23h ago',
    unread: true,
    messages: [
      {
        id: 'm3',
        sender: 'customer',
        text: 'Good afternoon! How long does the botanical keratin session usually take, and is a consultation included?',
        time: 'Yesterday, 11:05 AM',
      },
    ],
  },
  {
    id: 'enq-4',
    customerName: 'David Kamau',
    customerEmail: 'dkamau@horizongroup.ke',
    businessId: 'glow-beauty',
    businessName: 'Glow Beauty Studio',
    subject: 'Gift voucher purchase',
    preview: 'Thanks for confirming! I will pick up the voucher tomorrow afternoon.',
    time: '3d ago',
    unread: false,
    messages: [
      {
        id: 'm4',
        sender: 'customer',
        text: 'Hi, do you offer physical gift vouchers for Mother’s Day?',
        time: 'May 22, 9:20 AM',
      },
      {
        id: 'm5',
        sender: 'owner',
        text: 'Yes, we offer printed gift vouchers starting at KES 3,500 at our Westlands front desk.',
        time: 'May 22, 9:48 AM',
      },
      {
        id: 'm6',
        sender: 'customer',
        text: 'Thanks for confirming! I will pick up the voucher tomorrow afternoon.',
        time: 'May 22, 10:15 AM',
      },
    ],
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    title: 'Glow Beauty Studio is now live',
    description: 'Customers in Westlands can now discover and message your studio.',
    time: '2h ago',
    read: false,
  },
  {
    id: 'n2',
    title: '3 unread customer enquiries',
    description: 'Reply quickly to improve your visibility ranking.',
    time: '5h ago',
    read: false,
  },
  {
    id: 'n3',
    title: 'Taste Hub listing under review',
    description: 'Estimated approval time is under 24 hours.',
    time: '4h ago',
    read: true,
  },
];

export const BILLING_HISTORY: BillingRecord[] = [
  {
    id: 'INV-2026-05',
    date: 'May 15, 2026',
    description: 'Growth Workspace — 14-day Free trial',
    amount: 'KES 0',
    status: 'Active trial',
  },
  {
    id: 'INV-2026-06',
    date: 'May 29, 2026',
    description: 'Monthly renewal (if upgraded)',
    amount: 'KES 2,400',
    status: 'Upcoming',
  },
];

export const SUPPORT_FAQS = [
  {
    q: 'How long does business listing approval take?',
    a: 'Most submitted listings are reviewed within 24 business hours. Make sure your address pin, phone number, and at least one clear cover photo are added to speed up approval.',
  },
  {
    q: 'How is my Digital Readiness score calculated?',
    a: 'Each business profile has a weighted checklist covering photography, verified contact details, operating hours, service pricing, and customer engagement. Completing tasks raises the score in real time.',
  },
  {
    q: 'Can I manage multiple Nairobi branches under one account?',
    a: 'Yes. You can add unlimited businesses or branch locations from the Overview page using the List Your Business button and switch between them effortlessly.',
  },
  {
    q: 'What happens when my Free trial ends?',
    a: 'Your existing listings stay safely saved in your workspace. You can choose the Growth or Scale plan anytime to unlock priority placement, advanced analytics, and team seats.',
  },
];

export const BUSINESS_CATEGORIES = [
  'Beauty & Personal Care',
  'Food & Hospitality',
  'Technology & IT',
  'Retail & Fashion',
  'Health & Wellness',
  'Professional Services',
  'Home & Maintenance',
];

export const COVER_OPTIONS = [
  { label: 'Modern Studio', path: '/images/glow-beauty.jpg' },
  { label: 'Dining Lounge', path: '/images/taste-hub.jpg' },
  { label: 'Office Space', path: '/images/tech-solutions.jpg' },
];

export function computeReadiness(business: Business): number {
  const totalWeight = business.tasks.reduce((sum, t) => sum + t.weight, 0);
  if (!totalWeight) return 0;
  const doneWeight = business.tasks
    .filter((t) => t.completed)
    .reduce((sum, t) => sum + t.weight, 0);
  return Math.round((doneWeight / totalWeight) * 100);
}

export function getReadinessMeta(score: number): {
  label: string;
  barColor: string;
  textColor: string;
  trackColor: string;
} {
  if (score >= 80) {
    return {
      label: 'Looking good',
      barColor: '#3D8C40',
      textColor: '#3D8C40',
      trackColor: '#E5ECF2',
    };
  }
  if (score >= 50) {
    return {
      label: 'Getting there',
      barColor: '#D4A72C',
      textColor: '#B88912',
      trackColor: '#E5ECF2',
    };
  }
  return {
    label: 'Just starting',
    barColor: '#4B8B54',
    textColor: '#64748B',
    trackColor: '#E2E8F0',
  };
}

export const INITIAL_BUSINESS_ENQUIRIES: BusinessEnquiry[] = [
  {
    id: 'be-1',
    businessId: 'glow-beauty',
    referenceNumber: '#1048',
    senderName: 'Sarah Wanjiku',
    initials: 'SW',
    senderEmail: 'sarah.wanjiku@gmail.com',
    senderPhone: '0722 418 902',
    subject: 'Update business opening hours',
    preview: 'Hi, I need help updating the weekend opening hours on our business profile...',
    message:
      'Hi, I need help updating the weekend opening hours on our business profile so clients can book Saturday morning bridal sessions directly.',
    category: 'Business listing',
    companyName: 'Glow Beauty Studio',
    status: 'new',
    timestamp: '10:42 AM',
    receivedMeta: 'Mar 20, 10:42 AM',
    source: 'Contact us form',
  },
  {
    id: 'be-2',
    businessId: 'glow-beauty',
    referenceNumber: '#1047',
    senderName: 'David Ochieng',
    initials: 'DO',
    senderEmail: 'david.o@outlook.com',
    senderPhone: '0711 504 221',
    subject: 'Question about my latest invoice',
    preview: 'I noticed an additional charge on our March invoice and would like some clarification...',
    message:
      'I noticed an additional charge on our March invoice and would like some clarification regarding the featured placement add-on for Westlands.',
    category: 'Subscription & billing',
    companyName: 'Ochieng Ventures',
    status: 'in_progress',
    timestamp: '9:18 AM',
    receivedMeta: 'Mar 20, 9:18 AM',
    source: 'Contact us form',
  },
  {
    id: 'be-3',
    businessId: 'glow-beauty',
    referenceNumber: '#1046',
    senderName: 'Amina Hassan',
    initials: 'AH',
    senderEmail: 'amina.hassan@studio.ke',
    senderPhone: '0798 331 045',
    subject: 'Unable to add a team member',
    preview: 'The invitation link sent to our new marketing manager appears to have expired...',
    message:
      'The invitation link sent to our new marketing manager appears to have expired. Could you please resend the workspace invite so she can help reply to enquiries?',
    category: 'Account support',
    companyName: 'Amina Creative',
    status: 'new',
    timestamp: 'Yesterday',
    receivedMeta: 'Mar 19, 4:15 PM',
    source: 'Email form',
  },
  {
    id: 'be-4',
    businessId: 'glow-beauty',
    referenceNumber: '#1045',
    senderName: 'Brian Kamau',
    initials: 'BK',
    senderEmail: 'brian@northstar.co.ke',
    senderPhone: '0700 000 000',
    subject: 'Corporate partnership enquiry',
    preview: 'Our organisation is interested in discussing a partnership for the upcoming quarter...',
    message:
      'Our organisation is interested in discussing a partnership for the upcoming quarter. Please connect me with your partnerships team.',
    category: 'Partnerships',
    companyName: 'Northstar Consulting',
    status: 'resolved',
    timestamp: 'Mar 18',
    receivedMeta: 'Mar 18, 2:06 PM',
    source: 'Contact us form',
  },
  {
    id: 'be-5',
    businessId: 'taste-hub',
    referenceNumber: '#1044',
    senderName: 'Brian Ochieng',
    initials: 'BO',
    senderEmail: 'b.ochieng@outlook.com',
    senderPhone: '0720 887 311',
    subject: 'Private dinner booking for 14 guests',
    preview: 'Hello, can we reserve the main dining corner this Friday around 7:00 PM?',
    message:
      'Hello Taste Hub team, can we reserve the main dining corner this Friday around 7:00 PM for a birthday dinner of 14 guests? We would also like to preview the group menu.',
    category: 'Reservations',
    companyName: 'Taste Hub Dining',
    status: 'new',
    timestamp: '5h ago',
    receivedMeta: 'Mar 20, 6:40 PM',
    source: 'Contact us form',
  },
  {
    id: 'be-6',
    businessId: 'tech-solutions',
    referenceNumber: '#1043',
    senderName: 'Kevin Njoroge',
    initials: 'KN',
    senderEmail: 'kevin@ridgewood.co.ke',
    senderPhone: '0733 912 400',
    subject: 'Cloud migration consultation request',
    preview: 'We have a 25-person office in Upper Hill looking to move email and files to the cloud...',
    message:
      'We have a 25-person office in Upper Hill looking to move email and files to the cloud next month. Could you share an estimate and availability for a brief site visit?',
    category: 'IT Consulting',
    companyName: 'Ridgewood Capital',
    status: 'new',
    timestamp: '1d ago',
    receivedMeta: 'Mar 19, 11:20 AM',
    source: 'Contact us form',
  },
];

export const INITIAL_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    businessId: 'glow-beauty',
    authorName: 'Grace Mwangi',
    initials: 'GM',
    avatarColor: '#047857',
    rating: 5,
    dateLabel: '2 days ago',
    comment:
      'Exceptional service! The team was professional and efficient. Will definitely return.',
    status: 'awaiting_reply',
  },
  {
    id: 'rev-2',
    businessId: 'glow-beauty',
    authorName: 'James Kariuki',
    initials: 'JK',
    avatarColor: '#0f766e',
    rating: 4,
    dateLabel: '3 days ago',
    comment:
      'Great atmosphere and friendly stylists. The wait time on Saturday was slightly longer than expected, though the result was worth it.',
    status: 'flagged',
  },
  {
    id: 'rev-3',
    businessId: 'glow-beauty',
    authorName: 'Faith Njeri',
    initials: 'FN',
    avatarColor: '#0369a1',
    rating: 5,
    dateLabel: '5 days ago',
    comment:
      'Warm welcome and spotless studio in Westlands. My botanical hair treatment left my curls soft and glossy all week.',
    status: 'awaiting_reply',
  },
  {
    id: 'rev-4',
    businessId: 'glow-beauty',
    authorName: 'Daniel Mutua',
    initials: 'DM',
    avatarColor: '#047857',
    rating: 5,
    dateLabel: '1 week ago',
    comment:
      'Booked a gift session for my sister and she loved every minute. Very responsive team on enquiries too.',
    status: 'published',
    reply:
      'Thank you Daniel! We appreciate your trust and look forward to welcoming you and your sister again.',
  },
  {
    id: 'rev-5',
    businessId: 'taste-hub',
    authorName: 'Mercy Otieno',
    initials: 'MO',
    avatarColor: '#b45309',
    rating: 5,
    dateLabel: '2 days ago',
    comment:
      'Wood-fired dishes came out piping hot and the service was attentive without being rushed.',
    status: 'awaiting_reply',
  },
  {
    id: 'rev-6',
    businessId: 'tech-solutions',
    authorName: 'Samuel Kiprop',
    initials: 'SK',
    avatarColor: '#1d4ed8',
    rating: 4,
    dateLabel: '4 days ago',
    comment:
      'Knowledgeable engineers who resolved our office Wi-Fi drop-outs in one afternoon.',
    status: 'published',
    reply: 'Thank you Samuel! Reach out anytime your team needs support.',
  },
];

