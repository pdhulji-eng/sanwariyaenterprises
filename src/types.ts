export type AppView =
  | 'home'
  | 'product-detail'
  | 'bus-timetable'
  | 'owner-login'
  | 'owner-dashboard'
  | 'photo-gallery';

export type Language = 'hi' | 'en';

export type HomeTab = 'enterprises' | 'travels';

export interface ProductSpec {
  labelHi: string;
  labelEn: string;
  value: string;
  highlight?: 'crimson' | 'whatsapp' | 'default';
}

export interface EmiOption {
  id: string;
  months: number;
  label: string;
  monthlyAmount: string;
  popular?: boolean;
  planString: string;
}

export interface ProductItem {
  id: string;
  titleHi: string;
  titleEn: string;
  descriptionHi: string;
  descriptionEn: string;
  badgeText: string;
  features: string[];
  imageUrl: string;
  imageAlt: string;
  hasOrderButton: boolean;
  inquiryText: string;
  specs: ProductSpec[];
  emiOptions: EmiOption[];
  highlights: Array<{ icon: string; colorClass: string; label: string }>;
}

export interface AdminProductOverride {
  title?: string;
  removed?: boolean;
}

export type AdminProductsState = Record<string, AdminProductOverride>;

export interface BusRoute {
  id: string;
  city: string;
  routeValue: string;
  title: string;
  subtitleHi: string;
  coachType: string;
  departure: string;
  duration: string;
  arrival: string;
  fare: string;
}

export type SeatType = 'upper' | 'lower' | 'car_seat';

export interface BusBooking {
  id: string;
  route: string;
  travelDate: string;
  seats: number;
  seatType: SeatType;
  passengerName: string;
  phone: string;
  age: string;
  ticketPrice: number;
  priceSentAt?: string;
  createdAt: string;
}

export interface CustomerEntry {
  id: string;
  name: string;
  phone: string;
  age?: string;
  seatType?: SeatType;
  item: string;
  total: number;
  received: number;
  createdAt?: string;
}

export type PhotoCategory = 'chakki' | 'bus' | 'showroom';

export interface GalleryPhoto {
  id: string;
  caption: string;
  category: PhotoCategory;
  imageUrl: string;
  shareText: string;
  isCustom?: boolean;
}

export interface BankDetails {
  accountName: string;
  bankName: string;
  accountNo: string;
  ifsc: string;
  upiId: string;
  qrImageUrl: string;
}

export type CatalogCategory =
  | 'all'
  | 'flour_mills'
  | 'electronics'
  | 'travels';

export interface CatalogItem {
  id: string;
  category: Exclude<CatalogCategory, 'all'>;
  titleHi: string;
  titleEn: string;
  summaryHi: string;
  summaryEn: string;
  imageUrl: string;
  placeholderLabelHi: string;
  placeholderLabelEn: string;
  whatsappQuery: string;
}

