import {
  BankDetails,
  BusBooking,
  BusRoute,
  CustomerEntry,
  GalleryPhoto,
  ProductItem,
  SeatType,
} from '../types';

export const OWNER_PHONE = '9512845002';
export const OWNER_WHATSAPP_URL = 'https://wa.me/919512845002';
export const OWNER_TEL_URL = 'tel:+919512845002';

export const DEFAULT_LIVE_OFFER_HI =
  'उदयपुर, प्रतापगढ़, बांसवाड़ा एवं डूंगरपुर के किसी भी गांव में आटा चक्की की फ्री होम डिलीवरी उपलब्ध!';
export const DEFAULT_LIVE_OFFER_EN =
  'Free home delivery of Aata Chakki available in any village of Udaipur, Pratapgarh, Banswara & Dungarpur!';

export const HERO_SLIDES = [
  {
    id: 'slide-storefront',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrBTZ5sa4ugQQJEsNbuxTLXkXqlGm613MzCiYsC-_h5KBzMl8TkL-vItrGqN-IOby2dbPomBijsrL2U-VET17KjXq10xbkVyR_wXFcDa2JFvsJ3dIKROHOmNbAMBqQ6azyId0DyVYDfJ5X4RBFZtOkKTKwu5iOSCXGr8RJ7I0w1M4GrE_pJlWzgjrC27NeKnri0R2s1OKhAIwUvT-MiQRQLCjoVHeq4epMq-8kA5BfuDiQ76klz5oJqDnA',
    alt: 'Sanwariya Enterprises & Travels Storefront',
    kickerHi: 'नयागांव • सागवाड़ा शोरूम',
    kickerEn: 'Nayagaon • Sagwara Showroom',
    title: 'Sanwariya Enterprises & Travels',
  },
  {
    id: 'slide-bus',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrBOUGPzm9hWtD0qOtmQa2XZCNlI-kRgkx8S8ZSszHaYb2yUkM12n_0xnIjYK55AE5yiyMpRg6P3Cy1e7Ahp6dcUPjU8NZeH5t-msUrNiUXxH7CJNSQ3L1vaqS0LPsMyEub93mJnF9VJG-SUM_al5BbQ4ChnxQmL8AkhSEb-W6t6hHUuxEHUxQvQ5FXh6bNHwOa26T2Lkg6j-HBKYtpBQtRuNW2z5KBm4E2ry2pm7H32tbrT3jgn1BzNc0Y',
    alt: 'Sanwariya Travels Sleeper Bus Poster',
    kickerHi: 'Daily AC / Non-AC Sleeper',
    kickerEn: 'Daily AC / Non-AC Sleeper',
    title: 'Sanwariya Travels Sleeper Bus',
  },
];

export const TRAVELS_BANNER_IMAGE =
  'https://lh3.googleusercontent.com/aida/ALJJyrDlY91_uJ9VCv5jBh4lV2hOPtXl1QkbjxF1lCxEisIA1__h7AOld7Vd_PTmCyNKWSkUDj0RQ4pBV83361oC3hZ_iVJWkDkYdrHkZP8FlZGACHJQtaeA36DRGnGcGar2YvwtSKfp9EjFFEIbGwRNMtNchrw6OIklr5acZzYMoXs0RUBRtNuBAsplsq9KqpMXylGd_NTINEqNR83ZflWjDUI2xrYl0EnTjFgNsHW6LoliZCHumw41y3f1zi1g';

export const INITIAL_PRODUCTS: ProductItem[] = [
  {
    id: 'prod-1',
    titleHi: 'साँवरिया 7 kg Talky आटा चक्की (Croma+)',
    titleEn: 'Sanwariya 7 kg Talky Aata Chakki (Croma+)',
    descriptionHi:
      'घरेलू उपयोग के लिए सर्वश्रेष्ठ — पूरी तरह ऑटोमैटिक, कम बिजली खपत और शुद्ध ताज़ा आटा।',
    descriptionEn:
      'Best for home use — fully automatic, low power consumption, and fresh hygienic flour.',
    badgeText: 'Wholesale Rate • Free Village Delivery',
    features: ['5 Year Motor Warranty', 'Designer Body • Auto Vacuum Clean'],
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrCzPQwTMagKibQA1hq02CHNUiECLh3gU5s43eHamspnGYjUK5A7HSLLA0oA-gVcmIGQ9ePhQBDMlGIB85SdZAd0haWs0xqJd6utzd6g3W95i4Rhz7oJ3fzrWrTnsPRSXWm3M4a2ZTsnuKfh9SF4_Ve9Wt06H-l5IuiUOKFQRPlIIemnZntoZUMqi1NM16qLg9zkR_qObw7n8xWvsE56_fsBXesRf9BiqgXrepr1E-yN0VThQaG6iXhDxNw',
    imageAlt: 'साँवरिया 7 kg Talky आटा चक्की (Croma+)',
    hasOrderButton: false,
    inquiryText:
      'Hello Sanwariya Enterprises, please share rate for 7 kg Talky Aata Chakki (Croma+)',
    highlights: [
      { icon: 'workspace_premium', colorClass: 'text-crimson-red', label: '5 Yr Warranty' },
      { icon: 'bolt', colorClass: 'text-saffron-amber', label: '100% Copper' },
      { icon: 'local_shipping', colorClass: 'text-whatsapp', label: 'Free Delivery' },
    ],
    specs: [
      { labelHi: 'पिसाई क्षमता (Capacity)', labelEn: 'Grinding Capacity', value: '7–10 kg / hour' },
      { labelHi: 'मोटर पावर (Motor)', labelEn: 'Motor Power', value: '1 HP • 100% Copper' },
      { labelHi: 'बॉडी डिज़ाइन (Body)', labelEn: 'Cabinet Body', value: 'Designer Croma+ Wood' },
      { labelHi: 'जाली सेट (Jali Set)', labelEn: 'Included Sieves', value: '6 Stainless Steel Jali' },
      { labelHi: 'वारंटी (Warranty)', labelEn: 'Warranty', value: '5 Year Motor Warranty', highlight: 'crimson' },
      { labelHi: 'होम डिलीवरी (Delivery)', labelEn: 'Village Delivery', value: 'Free (4 Districts)', highlight: 'whatsapp' },
    ],
    emiOptions: [
      { id: 'emi-3', months: 3, label: '3 Months Plan', monthlyAmount: '₹4,850 / mo', planString: '3 Months (₹4,850/mo)' },
      { id: 'emi-6', months: 6, label: '6 Months • Popular', monthlyAmount: '₹2,520 / mo', popular: true, planString: '6 Months (₹2,520/mo)' },
      { id: 'emi-9', months: 9, label: '9 Months Plan', monthlyAmount: '₹1,750 / mo', planString: '9 Months (₹1,750/mo)' },
      { id: 'emi-12', months: 12, label: '12 Months Plan', monthlyAmount: '₹1,360 / mo', planString: '12 Months (₹1,360/mo)' },
    ],
  },
  {
    id: 'prod-2',
    titleHi: 'साँवरिया 2 HP स्टेनलेस स्टील आटा चक्की',
    titleEn: 'Sanwariya 2 HP Stainless Steel Aata Chakki',
    descriptionHi:
      'बड़े परिवार व डेली कमर्शियल उपयोग के लिए — हेवी स्टेनलेस स्टील चैंबर व 100% कॉपर मोटर।',
    descriptionEn:
      'Built for large households and heavy grinding — durable stainless steel body with 100% copper motor.',
    badgeText: 'Wholesale Rate • Free Village Delivery',
    features: ['100% Copper Winding Motor', 'Fully Automatic • Heavy Stainless Steel'],
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrDCIXuzGSVv8S5e2jfe2t7L0DMl_kOyyigS3KUn2N9_8Pu4_NvY_ysGJDDYS3XtdDTZith47vgbDoatETeqTIMioUU21TTeo4HsmG5i_EtERcIhfNuxMjHyn1h35Q_CGI6Z0che9YJt--jJIVazTg_pcbt-qiRmgXoMKZMVfV4UNiI8gdUGFLW4O5EolGVAp0KfuocuFXQEHTBY9LG9jrAr_llQul3zPtVEN5Y4TsEZ6n_zabCwp1utYQ',
    imageAlt: 'साँवरिया 2 HP स्टेनलेस स्टील आटा चक्की',
    hasOrderButton: true,
    inquiryText:
      'Hello Sanwariya Enterprises, please share rate for 2 HP Stainless Steel Aata Chakki',
    highlights: [
      { icon: 'workspace_premium', colorClass: 'text-crimson-red', label: '5 Yr Warranty' },
      { icon: 'bolt', colorClass: 'text-saffron-amber', label: '2 HP Copper' },
      { icon: 'local_shipping', colorClass: 'text-whatsapp', label: 'Free Delivery' },
    ],
    specs: [
      { labelHi: 'पिसाई क्षमता (Capacity)', labelEn: 'Grinding Capacity', value: '18–22 kg / hour' },
      { labelHi: 'मोटर पावर (Motor)', labelEn: 'Motor Power', value: '2 HP • 100% Copper' },
      { labelHi: 'बॉडी डिज़ाइन (Body)', labelEn: 'Cabinet Body', value: 'Heavy Stainless Steel' },
      { labelHi: 'जाली सेट (Jali Set)', labelEn: 'Included Sieves', value: '7 Heavy Duty Jali' },
      { labelHi: 'वारंटी (Warranty)', labelEn: 'Warranty', value: '5 Year Motor Warranty', highlight: 'crimson' },
      { labelHi: 'होम डिलीवरी (Delivery)', labelEn: 'Village Delivery', value: 'Free (4 Districts)', highlight: 'whatsapp' },
    ],
    emiOptions: [
      { id: 'emi-3', months: 3, label: '3 Months Plan', monthlyAmount: '₹7,200 / mo', planString: '3 Months (₹7,200/mo)' },
      { id: 'emi-6', months: 6, label: '6 Months • Popular', monthlyAmount: '₹3,750 / mo', popular: true, planString: '6 Months (₹3,750/mo)' },
      { id: 'emi-9', months: 9, label: '9 Months Plan', monthlyAmount: '₹2,600 / mo', planString: '9 Months (₹2,600/mo)' },
      { id: 'emi-12', months: 12, label: '12 Months Plan', monthlyAmount: '₹2,020 / mo', planString: '12 Months (₹2,020/mo)' },
    ],
  },
  {
    id: 'prod-3',
    titleHi: 'साँवरिया कमर्शियल पल्वराइज़र (Pulverizer)',
    titleEn: 'Sanwariya Commercial Pulverizer',
    descriptionHi:
      'मसाला, हल्दी, मिर्च व अनाज पिसाई की हैवी ड्यूटी कमर्शियल मशीन।',
    descriptionEn:
      'Heavy-duty commercial grain & spice mill built for continuous shop and business output.',
    badgeText: 'Wholesale Rate • Free Village Delivery',
    features: ['Heavy Duty Commercial Grain & Spice Mill', 'High Output • Low Maintenance'],
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrADR-Zevj7Ly9eP1UMXvb4Sn7dWsdjmkynvPJboLaXOsfrs-o8mKrVejxSkyXSmWZhKcQqK9yyinNVYCRp7hI-7kiawf04WO7m6qJW6rb7U2IUd2za-V-KNPi8vwr5qPX0hpJujipaD_NjIgLWyoq4CA3PbymdWva9dmXguckJa5gkCd6zGrIlTfrfTX6dfcld-_y61nUYoexW5AM9ppuG9dZl9zgkimruVFWDmiwol_0FdsYXtIJ4WjyuOIWFn',
    imageAlt: 'साँवरिया कमर्शियल पल्वराइज़र (Pulverizer)',
    hasOrderButton: true,
    inquiryText:
      'Hello Sanwariya Enterprises, please share rate for Commercial Pulverizer',
    highlights: [
      { icon: 'precision_manufacturing', colorClass: 'text-crimson-red', label: 'Commercial' },
      { icon: 'bolt', colorClass: 'text-saffron-amber', label: 'High Output' },
      { icon: 'local_shipping', colorClass: 'text-whatsapp', label: 'Free Delivery' },
    ],
    specs: [
      { labelHi: 'पिसाई क्षमता (Capacity)', labelEn: 'Grinding Capacity', value: '30–45 kg / hour' },
      { labelHi: 'मोटर पावर (Motor)', labelEn: 'Motor Power', value: '3 HP / 5 HP Copper' },
      { labelHi: 'उपयोग (Usage)', labelEn: 'Applications', value: 'Grain, Turmeric, Chilli & Spices' },
      { labelHi: 'बॉडी डिज़ाइन (Body)', labelEn: 'Cabinet Body', value: 'Mild Steel / SS Hopper' },
      { labelHi: 'सर्विस सपोर्ट (Support)', labelEn: 'Service Support', value: 'Sagwara & Nayagaon Center', highlight: 'crimson' },
      { labelHi: 'होम डिलीवरी (Delivery)', labelEn: 'Village Delivery', value: 'Free (4 Districts)', highlight: 'whatsapp' },
    ],
    emiOptions: [
      { id: 'emi-3', months: 3, label: '3 Months Plan', monthlyAmount: '₹9,800 / mo', planString: '3 Months (₹9,800/mo)' },
      { id: 'emi-6', months: 6, label: '6 Months • Popular', monthlyAmount: '₹5,100 / mo', popular: true, planString: '6 Months (₹5,100/mo)' },
      { id: 'emi-9', months: 9, label: '9 Months Plan', monthlyAmount: '₹3,500 / mo', planString: '9 Months (₹3,500/mo)' },
      { id: 'emi-12', months: 12, label: '12 Months Plan', monthlyAmount: '₹2,720 / mo', planString: '12 Months (₹2,720/mo)' },
    ],
  },
  {
    id: 'prod-4',
    titleHi: 'फ्रिज, इनवर्टर बैटरी, LCD और कंप्यूटर',
    titleEn: 'Fridge, Inverter Battery, LCD & Computer',
    descriptionHi:
      'सभी प्रमुख ब्रांड के होम अप्लायंसेज, इनवर्टर-बैटरी, एलसीडी टीवी व कंप्यूटर होलसेल रेट पर।',
    descriptionEn:
      'All top-brand home appliances, inverter batteries, LED/LCD TVs, and computers at wholesale rates.',
    badgeText: 'Wholesale Rate • Free Village Delivery',
    features: ['All Brand Home Appliances', 'Company Warranty • Easy Village Delivery'],
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrDZublvD5QomcLF8t9Q7nbIJ13Syn7E8nxnMZWqcX9OzYwAIMgTSnPNsQq26MUbZPVWSLEjoB9RETurz2vGW5AChiueudAHePD6yV1K4gHjODsVEb1pNUpcZ5iNOsLwKLaJ46L5Ct9xHzLJpPeUQv5xDLTRJzS2vhQXKm7d92pPmYiexhhlkCewvqgrUq9hbHlFVZQrXFVBoHWMmemtRrFUe65T475-fTerwPIE5c4Sh5drhlupK5fQ',
    imageAlt: 'फ्रिज, इनवर्टर बैटरी, LCD और कंप्यूटर',
    hasOrderButton: false,
    inquiryText:
      'Hello Sanwariya Enterprises, please share rates for Fridge, Inverter Battery, LCD & Computer',
    highlights: [
      { icon: 'verified', colorClass: 'text-crimson-red', label: 'Genuine Brands' },
      { icon: 'battery_charging_full', colorClass: 'text-saffron-amber', label: 'Inverter Setup' },
      { icon: 'local_shipping', colorClass: 'text-whatsapp', label: 'Free Delivery' },
    ],
    specs: [
      { labelHi: 'उत्पाद श्रेणी (Category)', labelEn: 'Product Range', value: 'Fridge, LED TV, PC & Inverter' },
      { labelHi: 'वारंटी (Warranty)', labelEn: 'Warranty', value: 'Official Brand Warranty', highlight: 'crimson' },
      { labelHi: 'फाइनेंस (Finance)', labelEn: 'EMI Support', value: 'Aadhaar & PAN Instant EMI' },
      { labelHi: 'होम डिलीवरी (Delivery)', labelEn: 'Village Delivery', value: 'Free (4 Districts)', highlight: 'whatsapp' },
    ],
    emiOptions: [
      { id: 'emi-3', months: 3, label: '3 Months Plan', monthlyAmount: '₹4,200 / mo', planString: '3 Months (₹4,200/mo)' },
      { id: 'emi-6', months: 6, label: '6 Months • Popular', monthlyAmount: '₹2,180 / mo', popular: true, planString: '6 Months (₹2,180/mo)' },
      { id: 'emi-9', months: 9, label: '9 Months Plan', monthlyAmount: '₹1,510 / mo', planString: '9 Months (₹1,510/mo)' },
      { id: 'emi-12', months: 12, label: '12 Months Plan', monthlyAmount: '₹1,180 / mo', planString: '12 Months (₹1,180/mo)' },
    ],
  },
];

export const BUS_ROUTES: BusRoute[] = [
  {
    id: 'route-mumbai',
    city: 'Mumbai',
    routeValue: 'Sagwara to Mumbai',
    title: 'Sagwara → Mumbai',
    subtitleHi: 'सागवाड़ा • नयागांव (आसपुर) → मुंबई',
    coachType: 'AC Sleeper 2+1',
    departure: '04:30 PM',
    duration: '14h 30m',
    arrival: '07:00 AM',
    fare: '₹1,100 / seat',
  },
  {
    id: 'route-ahmedabad',
    city: 'Ahmedabad',
    routeValue: 'Sagwara to Ahmedabad',
    title: 'Sagwara → Ahmedabad',
    subtitleHi: 'सागवाड़ा • नयागांव (आसपुर) → अहमदाबाद',
    coachType: 'AC / Non-AC',
    departure: '09:30 PM',
    duration: '08h 00m',
    arrival: '05:30 AM',
    fare: '₹550 / seat',
  },
  {
    id: 'route-surat',
    city: 'Surat',
    routeValue: 'Sagwara to Surat',
    title: 'Sagwara → Surat',
    subtitleHi: 'सागवाड़ा • नयागांव (आसपुर) → सूरत',
    coachType: 'AC Sleeper',
    departure: '07:00 PM',
    duration: '11h 00m',
    arrival: '06:00 AM',
    fare: '₹750 / seat',
  },
  {
    id: 'route-indore',
    city: 'Indore',
    routeValue: 'Sagwara to Indore',
    title: 'Sagwara → Indore',
    subtitleHi: 'सागवाड़ा • नयागांव (आसपुर) → इंदौर',
    coachType: 'Sleeper Coach',
    departure: '08:15 PM',
    duration: '10h 00m',
    arrival: '06:15 AM',
    fare: '₹650 / seat',
  },
  {
    id: 'route-rajkot',
    city: 'Rajkot',
    routeValue: 'Sagwara to Rajkot',
    title: 'Sagwara → Rajkot',
    subtitleHi: 'सागवाड़ा • नयागांव (आसपुर) → राजकोट',
    coachType: 'AC Sleeper',
    departure: '06:30 PM',
    duration: '12h 00m',
    arrival: '06:30 AM',
    fare: '₹850 / seat',
  },
  {
    id: 'route-jaipur',
    city: 'Jaipur',
    routeValue: 'Sagwara to Jaipur',
    title: 'Sagwara → Jaipur',
    subtitleHi: 'सागवाड़ा • नयागांव (आसपुर) → जयपुर',
    coachType: 'AC Sleeper',
    departure: '08:00 PM',
    duration: '10h 45m',
    arrival: '06:45 AM',
    fare: '₹700 / seat',
  },
];

export const SEAT_TYPE_OPTIONS: Array<{
  value: SeatType;
  labelEn: string;
  labelHi: string;
}> = [
  { value: 'upper', labelEn: 'Upper', labelHi: 'ऊपर (Upper)' },
  { value: 'lower', labelEn: 'Lower', labelHi: 'नीचे (Lower)' },
  { value: 'car_seat', labelEn: 'Car Seat', labelHi: 'कार सीट (Car Seat)' },
];

export function getSeatTypeLabel(seatType: SeatType): string {
  const match = SEAT_TYPE_OPTIONS.find((opt) => opt.value === seatType);
  return match ? match.labelEn : 'Upper';
}

export function getDefaultFareForRoute(routeValue: string): number {
  const route = BUS_ROUTES.find((r) => r.routeValue === routeValue);
  if (!route) return 0;
  const digits = route.fare.replace(/\D/g, '');
  return parseInt(digits || '0', 10) || 0;
}

export const INITIAL_BOOKINGS: BusBooking[] = [
  {
    id: 'booking-1',
    route: 'Sagwara to Mumbai',
    travelDate: '2026-12-15',
    seats: 2,
    seatType: 'lower',
    passengerName: 'राजेश पाटीदार',
    phone: '9829045678',
    age: '32',
    ticketPrice: 2200,
    createdAt: '2026-12-13T08:30:00.000Z',
  },
];

export const INITIAL_CUSTOMERS: CustomerEntry[] = [
  {
    id: 'cust-1',
    name: 'महेश शर्मा (नयागांव)',
    phone: '9829012345',
    item: '7 kg Talky आटा चक्की (Croma+)',
    total: 16500,
    received: 11500,
  },
  {
    id: 'cust-2',
    name: 'कमलेश पाटीदार (आसपुर)',
    phone: '9414056789',
    item: '2 HP स्टेनलेस स्टील चक्की',
    total: 24200,
    received: 18000,
  },
  {
    id: 'cust-3',
    name: 'अशोक जैन (सागवाड़ा)',
    phone: '9928111222',
    age: '41',
    seatType: 'upper',
    item: 'Sagwara → Mumbai (2 Seats)',
    total: 13000,
    received: 13000,
  },
];

export const UPI_QR_IMAGE_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrDTkW1kov7my03QwAYaQPOZUV6ukPXFewEp7zRjfxz7QW23TCPTQM8RGZqo1-CPhHRSCf83vzcb1A738wOfaJE9FsR_mN_TjMv5sW4VzKLBbGToZlHYINXZTUXRlAgGVMRIfaYnaTSMuMybjLLE8TVDnHaXkucdyNYWy7uNwDEZWkNFcIpunG8Vpl-mWSf15Y0t9VdpncqUXmDUL2N6uvYuYAh7bLRef0G4WufnrDF1hmZb5oQ';

export const INITIAL_GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'photo-1',
    caption: '7 kg Talky आटा चक्की (Croma+)',
    category: 'chakki',
    imageUrl: INITIAL_PRODUCTS[0].imageUrl,
    shareText:
      'साँवरिया 7 kg Talky आटा चक्की (Croma+) — 5 साल मोटर वारंटी व फ्री गांव डिलीवरी।',
  },
  {
    id: 'photo-2',
    caption: '2 HP स्टेनलेस स्टील आटा चक्की',
    category: 'chakki',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrBh7mvCCIP4oxiNnkTL2f9o-lxUzxe3sNCsCLSOxEc8JCOuQoZgoefxpQMosSruADROiVIgGSP3K-riLaycb02CmQHCILYZd2OvVslOCNUKv3aBiA16RmecfdBaakdz5NKoCPYXS8x5IjbHQAvNfz3SuiTScvhKsPBDySXpRMzUTQ-eYWguPEqrImxM4HHkFsJDqlGt1cTaj0w9T9HUCk2Zdx4hEDNzOsVvY4LQzSsjNaWU0F7Zuw',
    shareText:
      'साँवरिया 2 HP स्टेनलेस स्टील आटा चक्की — 100% कॉपर वाइंडिंग व ऑटोमैटिक।',
  },
  {
    id: 'photo-3',
    caption: 'Sanwariya Sleeper Bus Poster',
    category: 'bus',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrBxNEX6JqBXQGrh7qQOdSKF4iSEsrpCafegmWdy5FZn7iRPXCfHh1cPmSD81ysCUo1v2TxoV2qVrYmNjf7B7Zrqo58Vftj-17L3lXwzVuSLXkP8BgWXxOpPiVV7sERwhYuIvpxIzg3fz0TMUfaSMjpfTQjvUAsRQAt_gJRby5Huko9jXRALGH7bj7GKylE6ZOilBQ9ml_ugXN4NZOLvfmz7Ary6aK-QiSpZxFIrPPZl53oZlFwW7-aQxwU',
    shareText:
      'साँवरिया / आशापुरा ट्रैवल्स — सागवाड़ा से मुंबई, अहमदाबाद, सूरत, इंदौर, राजकोट व जयपुर दैनिक स्लीपर बस सेवा।',
  },
  {
    id: 'photo-4',
    caption: 'नयागांव • सागवाड़ा शोरूम',
    category: 'showroom',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrBgkYVW0rqSGMlaXMxhzdiWSvSChfxAIX-aGgRSXP4mxSqYFbvhtoTpIM2QR6TydoicluhkX1tRE8f4FbvYTQl3GtsCPKW_QzueSkPB_s1wecOJl7ZvIBXY7S9LiwQWklxsyafWxyURhJ-mhclObe-ZEW0KhDK1mpPHe0ZxsyQPayTsV2QXMZ4VeEi_t-ZlxpzvudyuCe3UAgvJibUGHcQyiKU3nffPsAucWzFXw46XmP7bGEnKdGSh',
    shareText:
      'साँवरिया ग्रुप शोरूम — नयागांव (आसपुर) • सागवाड़ा। संपर्क: 9512845002',
  },
  {
    id: 'photo-5',
    caption: 'कमर्शियल पल्वराइज़र (Pulverizer)',
    category: 'chakki',
    imageUrl: INITIAL_PRODUCTS[2].imageUrl,
    shareText:
      'साँवरिया कमर्शियल पल्वराइज़र — मसाला व अनाज पिसाई की हैवी ड्यूटी मशीन।',
  },
  {
    id: 'photo-6',
    caption: 'UPI पेमेंट QR कोड',
    category: 'showroom',
    imageUrl: UPI_QR_IMAGE_URL,
    shareText: 'साँवरिया ग्रुप पेमेंट UPI ID: sanwariyagroup@okaxis',
  },
];

export const INITIAL_BANK_DETAILS: BankDetails = {
  accountName: 'Sanwariya Enterprises & Travels',
  bankName: 'State Bank of India (Sagwara)',
  accountNo: '384920114509',
  ifsc: 'SBIN0031420',
  upiId: 'sanwariyagroup@okaxis',
  qrImageUrl: UPI_QR_IMAGE_URL,
};

export function buildWhatsAppLink(phone: string, text: string): string {
  const digits = phone.replace(/\D/g, '');
  const normalized = digits.length === 10 ? `91${digits}` : digits || '919512845002';
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

export function triggerExternalLink(url: string): void {
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function formatINR(amount: number): string {
  return `₹${Math.max(0, amount).toLocaleString('en-IN')}`;
}
