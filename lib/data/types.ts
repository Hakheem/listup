export type NavSection =
  | 'overview'
  | 'businesses'
  | 'enquiries'
  | 'billing'
  | 'help'
  | 'settings';

export type BusinessStatus = 'published' | 'pending' | 'inactive';

export type TimeRange = '7d' | '30d' | '90d';

export interface ReadinessTask {
  id: string;
  label: string;
  weight: number;
  completed: boolean;
}

export interface BusinessSocialLinks {
  facebook?: string;
  instagram?: string;
  tiktok?: string;
  twitter?: string;
  youtube?: string;
}

export interface BusinessDayHour {
  day: string;
  open: boolean;
  start: string;
  end: string;
}

export interface BusinessServiceItem {
  id: string;
  name: string;
  description: string;
  pricingMethod: 'starting_from' | 'fixed' | 'range' | 'quotation';
  price: string;
  maxPrice: string;
}

export interface Business {
  id: string;
  name: string;
  slogan?: string;
  category: string;
  subCategory?: string;
  location: string;
  county?: string;
  subCounty?: string;
  address?: string;
  status: BusinessStatus;
  image: string;
  logoUrl?: string;
  monogram?: string;
  monogramStyle?: 'serif' | 'bold' | 'icon';
  views: number;
  clicks?: number;
  enquiries: number;
  footerNote?: string;
  phone: string;
  whatsapp?: string;
  email: string;
  website: string;
  social?: BusinessSocialLinks;
  description: string;
  hours: string;
  hoursSchedule?: BusinessDayHour[];
  services?: BusinessServiceItem[];
  gallery?: (string | null)[];
  tasks: ReadinessTask[];
}

export type BusinessDetailTab = 'overview' | 'enquiries' | 'reviews';

export type ManageBusinessTab = 'basic' | 'hours' | 'services' | 'media';

export type BusinessEnquiryStatus = 'new' | 'in_progress' | 'resolved';

export interface BusinessEnquiry {
  id: string;
  businessId: string;
  referenceNumber: string;
  senderName: string;
  initials: string;
  senderEmail: string;
  senderPhone: string;
  subject: string;
  preview: string;
  message: string;
  category: string;
  companyName: string;
  status: BusinessEnquiryStatus;
  timestamp: string;
  receivedMeta: string;
  source: string;
}

export type ReviewStatus = 'awaiting_reply' | 'flagged' | 'published';

export interface CustomerReview {
  id: string;
  businessId: string;
  authorName: string;
  initials: string;
  avatarColor: string;
  rating: number;
  dateLabel: string;
  comment: string;
  status: ReviewStatus;
  reply?: string;
}

export interface ActivityItem {
  id: string;
  title: string;
  timestamp: string;
  tone: 'green' | 'blue' | 'cyan' | 'amber';
  icon: 'check' | 'store' | 'message' | 'clock' | 'info';
  detail?: string;
}

export interface PerformancePoint {
  date: string;
  views: number;
  enquiries: number;
}

export interface EnquiryMessage {
  id: string;
  sender: 'customer' | 'owner';
  text: string;
  time: string;
}

export interface Enquiry {
  id: string;
  customerName: string;
  customerEmail: string;
  businessId: string;
  businessName: string;
  subject: string;
  preview: string;
  time: string;
  unread: boolean;
  messages: EnquiryMessage[];
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
}

export interface WorkspaceSettings {
  ownerFirstName: string;
  ownerLastName?: string;
  studioName: string;
  email: string;
  phone: string;
  location: string;
  avatarUrl?: string;
  emailAlerts: boolean;
  enquiryAlerts: boolean;
  weeklyDigest: boolean;
  plan: string;
  billingCycle?: string;
  trialEndsAt?: string;
}

export interface BillingRecord {
  id: string;
  date: string;
  description: string;
  amount: string;
  status: 'Active trial' | 'Paid' | 'Upcoming';
}
