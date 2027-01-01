export type PageRoute =
  | 'home'
  | 'services'
  | 'team'
  | 'stylist'
  | 'booking'
  | 'packages'
  | 'gallery'
  | 'about'
  | 'contact'
  | 'account'
  | 'admin';

export type ServiceCategory =
  | 'Hair Services'
  | 'Skin & Facial'
  | 'Grooming'
  | 'Makeup'
  | 'Nails'
  | 'Spa & Relaxation';

export type GalleryCategory =
  | 'All'
  | 'Salon Interior'
  | 'Hair Transformations'
  | 'Hair Coloring'
  | 'Makeup Looks'
  | 'Skin Treatments'
  | 'Nail Art'
  | 'Customer Transformations';

export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'rejected';

export type PaymentMethod = 'razorpay' | 'cash';

export type PaymentStatus = 'paid' | 'pay_at_salon' | 'refunded';

export type UserRole = 'customer' | 'admin';

export type MembershipTier = 'None' | 'Solis Silver' | 'Solis Gold' | 'Solis Privé';

export interface ServiceItem {
  id: string;
  name: string;
  category: ServiceCategory;
  description: string;
  price: number;
  durationMinutes: number;
  image: string;
  imagePosition?: string;
  featured?: boolean;
}

export interface StylistPortfolioItem {
  title: string;
  category: string;
  image: string;
  imagePosition?: string;
}

export interface StylistReview {
  id: string;
  customerName: string;
  rating: number;
  date: string;
  comment: string;
  service: string;
}

export interface Stylist {
  id: string;
  name: string;
  designation: string;
  specialization: string;
  categories: ServiceCategory[];
  experienceYears: number;
  bio: string;
  philosophy: string;
  rating: number;
  reviewCount: number;
  workingDays: string[]; // ['Mon', 'Tue', ...]
  portrait: string;
  portraitPosition?: string;
  languages: string[];
  certifications: string[];
  portfolio: StylistPortfolioItem[];
  reviews: StylistReview[];
  available: boolean;
}

export interface SalonPackage {
  id: string;
  name: string;
  audience: string;
  description: string;
  features: string[];
  originalPrice: number;
  price: number;
  validity: string;
  includedServiceIds: string[];
  popular?: boolean;
  isMembership?: boolean;
  active: boolean;
}

export interface PromoCode {
  code: string;
  label: string;
  discountType: 'percent' | 'fixed';
  value: number;
  minOrder: number;
  active: boolean;
}

export interface BlockedSlot {
  id: string;
  stylistId: string; // 'all' or specific stylist id
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g., '11:00'
  reason: string;
}

export interface Appointment {
  id: string; // Unique Booking ID e.g., AS-2026-4819
  userId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  isFirstTime: boolean;
  specialInstructions: string;
  serviceIds: string[];
  serviceNames: string[];
  packageId?: string;
  packageName?: string;
  stylistId: string;
  stylistName: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // 'HH:mm' 24h format
  durationMinutes: number;
  subtotal: number;
  discountAmount: number;
  promoCode?: string;
  loyaltyPointsUsed: number;
  loyaltyDiscount: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentRef?: string;
  status: AppointmentStatus;
  createdAt: string;
  reviewed?: boolean;
  rating?: number;
  reviewComment?: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: Exclude<GalleryCategory, 'All'>;
  stylistName: string;
  caption: string;
  image: string;
  imagePosition?: string;
  aspect: 'portrait' | 'landscape' | 'square';
}

export interface CustomerReview {
  id: string;
  customerName: string;
  service: string;
  stylistName: string;
  rating: number;
  comment: string;
  date: string;
  beforeAfterNote?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  password: string;
  loyaltyPoints: number;
  membershipTier: MembershipTier;
  membershipValidUntil?: string;
  favoriteStylistIds: string[];
  joinedAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
  createdAt: string;
}

export interface SalonStoreState {
  services: ServiceItem[];
  stylists: Stylist[];
  packages: SalonPackage[];
  promoCodes: PromoCode[];
  appointments: Appointment[];
  blockedSlots: BlockedSlot[];
  gallery: GalleryItem[];
  testimonials: CustomerReview[];
  users: UserProfile[];
  contactMessages: ContactMessage[];
  currentUserId: string | null;
}
