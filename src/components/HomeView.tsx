import React, { useEffect, useState } from 'react';
import {
  BUS_ROUTES,
  DEFAULT_LIVE_OFFER_EN,
  DEFAULT_LIVE_OFFER_HI,
  HERO_SLIDES,
  INITIAL_CATALOG_ITEMS,
  OWNER_PHONE,
  SEAT_TYPE_OPTIONS,
  TRAVELS_BANNER_IMAGE,
  buildWhatsAppLink,
  getDefaultFareForRoute,
  getSeatTypeLabel,
  getTodayLocalDate,
  triggerExternalLink,
} from '../data/initialData';
import {
  AdminProductsState,
  AppView,
  BusBooking,
  HomeTab,
  Language,
  ProductItem,
  SeatType,
} from '../types';
import { DigitalCatalogSection } from './DigitalCatalogSection';
import { PWAInstallButton } from './PWAInstallButton';
import { ResilientImage } from './ResilientImage';
import { StickyBottomBar } from './StickyBottomBar';

interface HomeViewProps {
  lang: Language;
  onToggleLang: () => void;
  activeTab: HomeTab;
  onChangeTab: (tab: HomeTab) => void;
  liveOffer: string;
  products: ProductItem[];
  adminProducts: AdminProductsState;
  catalogPhotos: Record<string, string>;
  isOwnerLoggedIn: boolean;
  onUpdateCatalogPhoto: (itemId: string, imageUrl: string) => void;
  onRemoveCatalogPhoto: (itemId: string) => void;
  onCreateBooking: (
    booking: Omit<BusBooking, 'id' | 'createdAt'>
  ) => BusBooking;
  onNavigate: (view: AppView, productId?: string) => void;
  onShowToast: (msg: string) => void;
}

export function HomeView({
  lang,
  onToggleLang,
  activeTab,
  onChangeTab,
  liveOffer,
  products,
  adminProducts,
  catalogPhotos,
  isOwnerLoggedIn,
  onUpdateCatalogPhoto,
  onRemoveCatalogPhoto,
  onCreateBooking,
  onNavigate,
  onShowToast,
}: HomeViewProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [orderModalProduct, setOrderModalProduct] = useState<string | null>(null);

  // Quick Order Modal state
  const [orderName, setOrderName] = useState('');
  const [orderPhone, setOrderPhone] = useState('');
  const [orderQty, setOrderQty] = useState('1');
  const [orderVillage, setOrderVillage] = useState('');

  // Bus Inquiry Form state
  const [busRoute, setBusRoute] = useState(BUS_ROUTES[0].routeValue);
  const [busDate, setBusDate] = useState(() => getTodayLocalDate());
  const [busSeats, setBusSeats] = useState('1');
  const [busSeatType, setBusSeatType] = useState<SeatType>('lower');
  const [passengerName, setPassengerName] = useState('');
  const [passengerPhone, setPassengerPhone] = useState('');
  const [passengerAge, setPassengerAge] = useState('');
  const [latestBooking, setLatestBooking] = useState<BusBooking | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  const displayedOffer =
    lang === 'en' && liveOffer === DEFAULT_LIVE_OFFER_HI
      ? DEFAULT_LIVE_OFFER_EN
      : liveOffer;

  const visibleProducts = products.filter((p) => !adminProducts[p.id]?.removed);

  const handleShareApp = async () => {
    const shareText =
      'साँवरिया ग्रुप (Sanwariya Enterprises & Travels, Sagwara) - आटा चक्की, इलेक्ट्रॉनिक्स व स्लीपर बस बुकिंग के लिए हमारा ऐप देखें:';
    const currentUrl = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Sanwariya Group App',
          text: shareText,
          url: currentUrl,
        });
        return;
      } catch {
        // User cancelled or share unsupported in frame; fall back to WhatsApp
      }
    }

    if (navigator.clipboard) {
      navigator.clipboard.writeText(`${shareText} ${currentUrl}`).catch(() => {});
    }
    triggerExternalLink(`https://wa.me/?text=${encodeURIComponent(`${shareText} ${currentUrl}`)}`);
    onShowToast(
      lang === 'hi' ? 'ऐप लिंक शेयर किया जा रहा है' : 'Sharing Sanwariya Group app link'
    );
  };

  const handleQuickOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderModalProduct) return;
    const msg =
      `New Order Request\n` +
      `Product: ${orderModalProduct}\n` +
      `Qty: ${orderQty}\n` +
      `Customer: ${orderName.trim()}\n` +
      `Mobile: ${orderPhone.trim()}\n` +
      `Village: ${orderVillage.trim()}`;
    const url = buildWhatsAppLink(OWNER_PHONE, msg);
    setOrderModalProduct(null);
    setOrderName('');
    setOrderPhone('');
    setOrderQty('1');
    setOrderVillage('');
    triggerExternalLink(url);
    onShowToast(
      lang === 'hi' ? 'WhatsApp ऑर्डर भेजा जा रहा है' : 'Opening WhatsApp order inquiry'
    );
  };

  const handleBusSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = passengerName.trim();
    const phone = passengerPhone.trim();
    const age = passengerAge.trim();
    if (!name || !phone || !age) return;

    const seatsCount = parseInt(busSeats || '1', 10) || 1;
    const defaultPrice = getDefaultFareForRoute(busRoute) * seatsCount;

    const saved = onCreateBooking({
      route: busRoute,
      travelDate: busDate,
      seats: seatsCount,
      seatType: busSeatType,
      passengerName: name,
      phone,
      age,
      ticketPrice: defaultPrice,
    });

    setLatestBooking(saved);
    setPassengerName('');
    setPassengerPhone('');
    setPassengerAge('');

    const seatLabel = getSeatTypeLabel(busSeatType);
    const msg =
      `Bus Seat Booking Request\n` +
      `Route: ${busRoute}\n` +
      `Date: ${busDate}\n` +
      `Seats: ${seatsCount} (${seatLabel})\n` +
      `Passenger: ${name}\n` +
      `Age: ${age}\n` +
      `Mobile: ${phone}`;
    triggerExternalLink(buildWhatsAppLink(OWNER_PHONE, msg));
    onShowToast(
      lang === 'hi'
        ? 'बुकिंग सेव हो गई! एडमिन जल्द टिकट किराया भेजेंगे'
        : 'Booking saved! Admin will share your ticket price'
    );
  };

  return (
    <div className="min-h-screen w-full bg-light-background flex flex-col pb-28">
      {/* 1. TOP HEADER & LIVE NOTICE */}
      <header className="sticky top-0 z-30 bg-crimson-red bg-gradient-to-r from-crimson-red to-light-secondary text-on-crimson-red shadow-md">
        <div className="w-full max-w-5xl mx-auto px-3 sm:px-4 py-3 flex items-center justify-between gap-2 sm:gap-4">
          <div className="min-w-0 flex-1">
            <h1 className="font-headline text-[16px] sm:text-[18px] leading-[22px] sm:leading-[24px] tracking-[-0.1px] font-bold text-on-crimson-red text-balance truncate">
              {lang === 'hi' ? 'साँवरिया ग्रुप (Sanwariya Group)' : 'Sanwariya Group'}
            </h1>
            <p className="font-body text-[11px] sm:text-[12px] leading-[16px] sm:leading-[17px] font-medium text-on-crimson-red/95 flex items-center gap-1 mt-0.5 truncate">
              <span className="material-symbols-outlined text-[14px] shrink-0" aria-hidden="true">
                location_on
              </span>
              <span className="truncate">
                {lang === 'hi' ? 'नयागांव (आसपुर) • सागवाड़ा' : 'Nayagaon (Aspur) • Sagwara'}
              </span>
            </p>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-on-crimson-red/90">
            <button
              type="button"
              onClick={() => onChangeTab('enterprises')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {lang === 'hi' ? 'आटा चक्की' : 'Aata Chakki'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('bus-timetable')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {lang === 'hi' ? 'बस समय सारणी' : 'Bus Timetable'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('photo-gallery')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {lang === 'hi' ? 'फोटो गैलरी' : 'Photo Gallery'}
            </button>
          </nav>

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleLang}
              aria-label="Toggle Hindi and English language"
              className="min-h-[32px] sm:min-h-[36px] px-2 sm:px-2.5 py-1 rounded-full bg-light-surface text-crimson-red shadow-sm hover:bg-crimson-container transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="font-label text-[11px] sm:text-xs font-semibold text-crimson-red">
                {lang === 'hi' ? 'हिंदी / EN' : 'EN / हिंदी'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleShareApp}
              aria-label="Share Sanwariya Group App"
              className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-light-surface/20 text-on-crimson-red hover:bg-light-surface/30 transition-colors duration-150 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px] sm:text-[20px]" aria-hidden="true">
                share
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('owner-login')}
              aria-label="Admin Login"
              title={lang === 'hi' ? 'एडमिन लॉगिन' : 'Admin Login'}
              className="min-h-[32px] sm:min-h-[34px] inline-flex items-center justify-center gap-1 px-2 sm:px-2.5 py-1 rounded-full bg-light-surface/20 text-on-crimson-red hover:bg-light-surface/30 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[14px] sm:text-[15px]" aria-hidden="true">
                admin_panel_settings
              </span>
              <span className="font-label text-[11px] font-semibold">
                Admin Login
              </span>
            </button>
          </div>
        </div>

        {/* Live Offer & Notice Banner */}
        <div
          className="bg-amber-container text-on-amber-container border-t border-saffron-amber/30"
          role="status"
        >
          <div className="w-full max-w-5xl mx-auto px-4 py-2 flex items-start gap-2">
            <span
              className="material-symbols-outlined text-[18px] text-saffron-amber shrink-0 mt-0.5"
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              campaign
            </span>
            <div className="flex-1 min-w-0">
              <span className="font-label text-[11px] leading-[14px] font-semibold tracking-wide text-on-amber-container block">
                Live Offer &amp; Notice
              </span>
              <p className="font-body text-[12px] leading-[17px] font-medium text-on-amber-container text-pretty">
                {displayedOffer}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="w-full max-w-5xl mx-auto px-4 pt-4 flex flex-col gap-5">
        {/* 2. LARGE HERO PHOTO BANNER */}
        <section aria-label="Featured Storefront and Travels">
          <div className="relative w-full h-[240px] md:h-[300px] rounded-[20px] overflow-hidden shadow-md bg-light-surface-container">
            {HERO_SLIDES.map((slide, idx) => (
              <div
                key={slide.id}
                className={`absolute inset-0 transition-opacity duration-250 ease-out ${
                  idx === currentSlide ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
              >
                <ResilientImage
                  src={slide.imageUrl}
                  alt={slide.alt}
                  fallbackIcon={idx === 0 ? 'storefront' : 'directions_bus'}
                  fallbackLabel={slide.title}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent flex flex-col justify-end p-4 md:p-6">
                  <span className="font-label text-xs font-semibold text-amber-container">
                    {lang === 'hi' ? slide.kickerHi : slide.kickerEn}
                  </span>
                  <h2 className="font-headline text-base md:text-xl font-semibold text-white">
                    {slide.title}
                  </h2>
                </div>
              </div>
            ))}

            {/* Slide Dots */}
            <div className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5 bg-black/50 px-2.5 py-1.5 rounded-full">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setCurrentSlide(idx)}
                  aria-label={`Show ${slide.title}`}
                  className={`h-2 rounded-full transition-all duration-150 cursor-pointer ${
                    idx === currentSlide ? 'w-4 bg-white' : 'w-2 bg-white/60'
                  }`}
                />
              ))}
            </div>
          </div>
        </section>

        <PWAInstallButton lang={lang} variant="banner" />

        {/* 3. 2-TAB NAVIGATION SWITCHER */}
        <section aria-label="Business Divisions" className="flex flex-col gap-4">
          <div role="tablist" aria-label="Sanwariya Divisions" className="grid grid-cols-2 gap-2.5">
            <button
              role="tab"
              type="button"
              id="tab-enterprises"
              aria-selected={activeTab === 'enterprises'}
              onClick={() => onChangeTab('enterprises')}
              className={`min-h-[76px] flex flex-col items-center justify-center gap-1 p-3 rounded-[16px] transition-colors duration-150 cursor-pointer ${
                activeTab === 'enterprises'
                  ? 'bg-crimson-red text-on-crimson-red shadow-md'
                  : 'bg-light-surface text-light-on-surface border border-light-outline-variant shadow-sm hover:bg-light-surface-container-low'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[24px] ${
                  activeTab === 'enterprises' ? 'text-on-crimson-red' : 'text-crimson-red'
                }`}
                aria-hidden="true"
              >
                storefront
              </span>
              <span
                className={`font-label text-xs font-semibold text-center leading-snug ${
                  activeTab === 'enterprises' ? 'text-on-crimson-red' : 'text-light-on-surface'
                }`}
              >
                {lang === 'hi' ? 'साँवरिया ईन्टरप्राईजेज' : 'Sanwariya Enterprises'}
              </span>
              <span
                className={`font-label text-[11px] font-semibold text-center ${
                  activeTab === 'enterprises'
                    ? 'text-on-crimson-red/90'
                    : 'text-light-on-surface-variant'
                }`}
              >
                Aata Chakki &amp; Electronics
              </span>
            </button>

            <button
              role="tab"
              type="button"
              id="tab-travels"
              aria-selected={activeTab === 'travels'}
              onClick={() => onChangeTab('travels')}
              className={`min-h-[76px] flex flex-col items-center justify-center gap-1 p-3 rounded-[16px] transition-colors duration-150 cursor-pointer ${
                activeTab === 'travels'
                  ? 'bg-crimson-red text-on-crimson-red shadow-md'
                  : 'bg-light-surface text-light-on-surface border border-light-outline-variant shadow-sm hover:bg-light-surface-container-low'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[24px] ${
                  activeTab === 'travels' ? 'text-on-crimson-red' : 'text-crimson-red'
                }`}
                aria-hidden="true"
              >
                directions_bus
              </span>
              <span
                className={`font-label text-xs font-semibold text-center leading-snug ${
                  activeTab === 'travels' ? 'text-on-crimson-red' : 'text-light-on-surface'
                }`}
              >
                {lang === 'hi' ? 'साँवरिया / आशापुरा ट्रैवल्स' : 'Sanwariya / Ashapura Travels'}
              </span>
              <span
                className={`font-label text-[11px] font-semibold text-center ${
                  activeTab === 'travels'
                    ? 'text-on-crimson-red/90'
                    : 'text-light-on-surface-variant'
                }`}
              >
                Daily Sleeper Bus Booking
              </span>
            </button>
          </div>

          {/* 4. LARGE PRODUCT CARDS (Tab 1 Content) */}
          {activeTab === 'enterprises' ? (
            <div
              role="tabpanel"
              aria-labelledby="tab-enterprises"
              className="flex flex-col gap-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {visibleProducts.map((product) => {
                  const customTitle = adminProducts[product.id]?.title;
                  const displayTitle =
                    customTitle || (lang === 'hi' ? product.titleHi : product.titleEn);

                  return (
                    <article
                      key={product.id}
                      className="w-full bg-light-surface text-light-on-surface rounded-[20px] shadow-md border border-light-outline-variant/40 overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <button
                          type="button"
                          onClick={() => onNavigate('product-detail', product.id)}
                          className="w-full h-[240px] bg-light-surface-container-low overflow-hidden block relative group cursor-pointer text-left"
                          aria-label={`View details for ${displayTitle}`}
                        >
                          <ResilientImage
                            src={product.imageUrl}
                            alt={displayTitle}
                            fallbackIcon="precision_manufacturing"
                            fallbackLabel={displayTitle}
                            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                          />
                          <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full bg-black/70 text-white text-[11px] font-semibold inline-flex items-center gap-1">
                            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                              visibility
                            </span>
                            {lang === 'hi' ? 'विवरण व EMI देखें' : 'Specs & EMI'}
                          </span>
                        </button>

                        <div className="p-4 flex flex-col gap-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-whatsapp-container text-on-whatsapp-container">
                              <span
                                className="material-symbols-outlined text-[14px]"
                                aria-hidden="true"
                              >
                                verified
                              </span>
                              <span className="font-label text-[11px] font-semibold text-on-whatsapp-container">
                                {product.badgeText}
                              </span>
                            </span>
                          </div>

                          <header>
                            <button
                              type="button"
                              onClick={() => onNavigate('product-detail', product.id)}
                              className="text-left hover:text-crimson-red transition-colors cursor-pointer"
                            >
                              <h3 className="font-title text-[17px] leading-[24px] font-bold text-light-on-surface text-balance">
                                {displayTitle}
                              </h3>
                            </button>
                          </header>

                          <ul className="flex flex-col gap-1 text-light-on-surface-variant">
                            {product.features.map((feat) => (
                              <li key={feat} className="flex items-center gap-2">
                                <span
                                  className="material-symbols-outlined text-[16px] text-saffron-amber shrink-0"
                                  aria-hidden="true"
                                >
                                  check_circle
                                </span>
                                <span className="font-body text-sm text-light-on-surface-variant">
                                  {feat}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <footer className="px-4 pb-4 pt-1">
                        {product.hasOrderButton ? (
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setOrderModalProduct(displayTitle)}
                              className="min-h-[44px] w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-[12px] bg-crimson-red text-on-crimson-red shadow-sm hover:opacity-95 transition-opacity duration-150 cursor-pointer"
                            >
                              <span
                                className="material-symbols-outlined text-[18px]"
                                aria-hidden="true"
                              >
                                shopping_bag
                              </span>
                              <span className="font-label text-xs font-semibold text-on-crimson-red whitespace-nowrap">
                                {lang === 'hi' ? 'ऑर्डर करें' : 'Order Now'}
                              </span>
                            </button>
                            <a
                              href={buildWhatsAppLink(OWNER_PHONE, product.inquiryText)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-h-[44px] w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-[12px] bg-whatsapp text-on-whatsapp shadow-sm hover:opacity-95 transition-opacity duration-150"
                            >
                              <span
                                className="material-symbols-outlined text-[18px]"
                                aria-hidden="true"
                              >
                                chat
                              </span>
                              <span className="font-label text-xs font-semibold text-on-whatsapp whitespace-nowrap">
                                {lang === 'hi' ? 'रेट पूछें' : 'Ask Rate'}
                              </span>
                            </a>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-2">
                            <a
                              href={buildWhatsAppLink(OWNER_PHONE, product.inquiryText)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[12px] bg-whatsapp text-on-whatsapp shadow-sm hover:opacity-95 transition-opacity duration-150"
                            >
                              <span
                                className="material-symbols-outlined text-[20px]"
                                aria-hidden="true"
                              >
                                chat
                              </span>
                              <span className="font-label text-sm font-bold text-on-whatsapp">
                                {lang === 'hi'
                                  ? 'रेट पूछें / WhatsApp Inquiry'
                                  : 'Ask Rate / WhatsApp Inquiry'}
                              </span>
                            </a>
                          </div>
                        )}
                      </footer>
                    </article>
                  );
                })}
              </div>

              {visibleProducts.length === 0 && (
                <div className="bg-light-surface rounded-[20px] border border-light-outline-variant/50 p-6 text-center text-light-on-surface-variant">
                  <p className="font-body text-sm">
                    {lang === 'hi'
                      ? 'अभी कोई प्रोडक्ट उपलब्ध नहीं है। ओनर डैशबोर्ड से प्रोडक्ट जोड़ें।'
                      : 'No products are currently visible. Restore items from Owner Dashboard.'}
                  </p>
                </div>
              )}

              {/* Quick Access Row for Gallery & Bus Timetable on mobile/desktop */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('bus-timetable')}
                  className="min-h-[48px] bg-light-surface border border-light-outline-variant/60 rounded-[16px] px-3 py-2.5 flex items-center justify-center gap-2 text-light-on-surface hover:bg-light-surface-container-low transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px] text-crimson-red" aria-hidden="true">
                    schedule
                  </span>
                  <span className="font-label text-xs font-semibold whitespace-nowrap">
                    {lang === 'hi' ? 'बस समय सारणी' : 'Bus Timetable'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('photo-gallery')}
                  className="min-h-[48px] bg-light-surface border border-light-outline-variant/60 rounded-[16px] px-3 py-2.5 flex items-center justify-center gap-2 text-light-on-surface hover:bg-light-surface-container-low transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px] text-saffron-amber" aria-hidden="true">
                    photo_library
                  </span>
                  <span className="font-label text-xs font-semibold whitespace-nowrap">
                    {lang === 'hi' ? 'फोटो गैलरी' : 'Photo Gallery'}
                  </span>
                </button>
              </div>
            </div>
          ) : (
            /* 5. BUS BOOKING SECTION (Tab 2 Content) */
            <div
              role="tabpanel"
              aria-labelledby="tab-travels"
              className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start"
            >
              <div className="flex flex-col gap-4">
                {/* 220px Travel Banner */}
                <div className="relative w-full h-[220px] md:h-[260px] rounded-[20px] overflow-hidden shadow-md bg-light-surface-container">
                  <ResilientImage
                    src={TRAVELS_BANNER_IMAGE}
                    alt="Sanwariya / Ashapura Travels Daily Sleeper Bus"
                    fallbackIcon="directions_bus"
                    fallbackLabel="साँवरिया / आशापुरा ट्रैवल्स"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent flex flex-col justify-end p-4">
                    <span className="font-label text-xs font-semibold text-amber-container">
                      Daily Sleeper Bus Service
                    </span>
                    <h2 className="font-headline text-base md:text-lg font-semibold text-white">
                      {lang === 'hi'
                        ? 'साँवरिया / आशापुरा ट्रैवल्स'
                        : 'Sanwariya / Ashapura Travels'}
                    </h2>
                  </div>
                </div>

                {/* Full Timetable CTA Card */}
                <button
                  type="button"
                  onClick={() => onNavigate('bus-timetable')}
                  className="w-full bg-amber-container text-on-amber-container rounded-[16px] border border-saffron-amber/30 p-4 flex items-center justify-between gap-3 shadow-sm hover:opacity-95 transition-opacity cursor-pointer text-left"
                >
                  <div>
                    <p className="font-title text-[15px] font-bold text-on-amber-container">
                      {lang === 'hi'
                        ? 'दैनिक बस समय सारणी व किराया देखें'
                        : 'View Full Bus Timetable & Fares'}
                    </p>
                    <p className="font-body text-xs text-on-amber-container/90">
                      Mumbai • Ahmedabad • Surat • Indore • Rajkot • Jaipur
                    </p>
                  </div>
                  <span className="material-symbols-outlined text-[22px] text-crimson-red shrink-0" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              </div>

              {/* Bus Seat Booking Inquiry Form Card */}
              <article className="w-full bg-light-surface text-light-on-surface rounded-[20px] shadow-md border border-light-outline-variant/40 p-4 md:p-5 flex flex-col gap-3">
                <header className="flex flex-col gap-1">
                  <h3 className="font-title text-[17px] font-bold text-light-on-surface">
                    Bus Seat Booking Inquiry
                  </h3>
                  <p className="font-body text-xs font-medium text-light-on-surface-variant">
                    {lang === 'hi'
                      ? 'सागवाड़ा से मुंबई, अहमदाबाद, सूरत, इंदौर, राजकोट व जयपुर'
                      : 'Direct daily sleeper buses from Sagwara & Nayagaon'}
                  </p>
                </header>

                <form onSubmit={handleBusSubmit} className="flex flex-col gap-3">
                  <label className="w-full flex flex-col gap-1">
                    <span className="font-label text-xs font-semibold text-light-on-surface">
                      Route (यात्रा मार्ग)
                    </span>
                    <select
                      value={busRoute}
                      onChange={(e) => setBusRoute(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-[12px] bg-light-surface text-light-on-surface border border-light-outline-variant focus:border-crimson-red focus:ring-1 focus:ring-crimson-red font-body text-sm"
                    >
                      {BUS_ROUTES.map((r) => (
                        <option key={r.id} value={r.routeValue}>
                          {r.routeValue} ({r.subtitleHi})
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="w-full flex flex-col gap-1">
                      <span className="font-label text-xs font-semibold text-light-on-surface">
                        Travel Date (दिनांक)
                      </span>
                      <input
                        type="date"
                        value={busDate}
                        onChange={(e) => setBusDate(e.target.value)}
                        className="w-full px-2.5 py-2.5 rounded-[12px] bg-light-surface text-light-on-surface border border-light-outline-variant focus:border-crimson-red focus:ring-1 focus:ring-crimson-red font-body text-sm tabular-nums"
                      />
                    </label>

                    <label className="w-full flex flex-col gap-1">
                      <span className="font-label text-xs font-semibold text-light-on-surface">
                        Seats (सीट संख्या)
                      </span>
                      <select
                        value={busSeats}
                        onChange={(e) => setBusSeats(e.target.value)}
                        className="w-full px-2.5 py-2.5 rounded-[12px] bg-light-surface text-light-on-surface border border-light-outline-variant focus:border-crimson-red focus:ring-1 focus:ring-crimson-red font-body text-sm tabular-nums"
                      >
                        <option value="1">1 Seat</option>
                        <option value="2">2 Seats</option>
                        <option value="3">3 Seats</option>
                        <option value="4">4 Seats</option>
                        <option value="5">5 Seats</option>
                      </select>
                    </label>
                  </div>

                  <div className="w-full flex flex-col gap-1">
                    <span className="font-label text-xs font-semibold text-light-on-surface">
                      {lang === 'hi'
                        ? 'सीट का प्रकार (Seat Type)'
                        : 'Seat Type'}
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {SEAT_TYPE_OPTIONS.map((opt) => {
                        const isSelected = busSeatType === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setBusSeatType(opt.value)}
                            aria-pressed={isSelected}
                            className={`min-h-[40px] px-2 py-2 rounded-[12px] font-label text-xs font-semibold border transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-crimson-red text-on-crimson-red border-crimson-red shadow-sm'
                                : 'bg-light-surface text-light-on-surface border-light-outline-variant hover:bg-light-surface-container-low'
                            }`}
                          >
                            {lang === 'hi' ? opt.labelHi : opt.labelEn}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <label className="w-full flex flex-col gap-1">
                    <span className="font-label text-xs font-semibold text-light-on-surface">
                      {lang === 'hi'
                        ? 'यात्री का नाम (Passenger Name)'
                        : 'Passenger Name'}
                    </span>
                    <input
                      type="text"
                      required
                      value={passengerName}
                      onChange={(e) => setPassengerName(e.target.value)}
                      placeholder="यात्री का नाम लिखें / Enter full name"
                      className="w-full px-3 py-2.5 rounded-[12px] bg-light-surface text-light-on-surface border border-light-outline-variant focus:border-crimson-red focus:ring-1 focus:ring-crimson-red font-body text-sm placeholder:text-light-outline"
                    />
                  </label>

                  <div className="grid grid-cols-[1.5fr_1fr] gap-2.5">
                    <label className="w-full flex flex-col gap-1">
                      <span className="font-label text-xs font-semibold text-light-on-surface">
                        {lang === 'hi' ? 'मोबाइल नंबर (Mobile)' : 'Mobile Number'}
                      </span>
                      <input
                        type="tel"
                        inputMode="numeric"
                        required
                        value={passengerPhone}
                        onChange={(e) => setPassengerPhone(e.target.value)}
                        placeholder="98290XXXXX"
                        className="w-full px-2.5 py-2.5 rounded-[12px] bg-light-surface text-light-on-surface border border-light-outline-variant focus:border-crimson-red focus:ring-1 focus:ring-crimson-red font-mono text-[13px] font-bold tabular-nums placeholder:text-light-outline"
                      />
                    </label>

                    <label className="w-full flex flex-col gap-1">
                      <span className="font-label text-xs font-semibold text-light-on-surface">
                        {lang === 'hi' ? 'उम्र (Age)' : 'Age'}
                      </span>
                      <input
                        type="number"
                        min="1"
                        max="120"
                        required
                        value={passengerAge}
                        onChange={(e) => setPassengerAge(e.target.value)}
                        placeholder="28"
                        className="w-full px-2.5 py-2.5 rounded-[12px] bg-light-surface text-light-on-surface border border-light-outline-variant focus:border-crimson-red focus:ring-1 focus:ring-crimson-red font-mono text-[13px] font-bold tabular-nums placeholder:text-light-outline"
                      />
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[12px] bg-whatsapp text-on-whatsapp shadow-sm hover:opacity-95 transition-opacity duration-150 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      confirmation_number
                    </span>
                    <span className="font-label text-sm font-bold text-on-whatsapp">
                      {lang === 'hi'
                        ? 'सीट बुक करें / Book Seat'
                        : 'Confirm Booking & WhatsApp'}
                    </span>
                  </button>

                  {latestBooking && (
                    <div
                      role="status"
                      className="rounded-[14px] bg-whatsapp-container text-on-whatsapp-container p-3 flex flex-col gap-1 text-xs"
                    >
                      <div className="flex items-center gap-1.5 font-title font-bold">
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                          check_circle
                        </span>
                        <span>
                          {lang === 'hi'
                            ? 'बुकिंग दर्ज हो गई!'
                            : 'Booking Request Saved!'}
                        </span>
                      </div>
                      <p className="font-body">
                        {latestBooking.passengerName} ({latestBooking.age} yrs,{' '}
                        {latestBooking.phone}) • {latestBooking.seats} Seat (
                        {getSeatTypeLabel(latestBooking.seatType)}) •{' '}
                        {latestBooking.route}
                      </p>
                      <p className="font-body text-[11px] opacity-90">
                        {lang === 'hi'
                          ? 'एडमिन जल्द ही आपके मोबाइल नंबर पर टिकट किराया भेजेंगे।'
                          : 'Admin can now view your booking and send the final ticket price.'}
                      </p>
                    </div>
                  )}
                </form>
              </article>
            </div>
          )}
        </section>

        {/* 6. DIGITAL BUSINESS CATALOG SECTION */}
        <DigitalCatalogSection
          lang={lang}
          items={INITIAL_CATALOG_ITEMS}
          customPhotos={catalogPhotos}
          isOwnerLoggedIn={isOwnerLoggedIn}
          onUpdatePhoto={onUpdateCatalogPhoto}
          onRemovePhoto={onRemoveCatalogPhoto}
        />
      </main>

      {/* 6. STICKY BOTTOM ACTION BAR */}
      <StickyBottomBar lang={lang} />

      {/* QUICK ORDER MODAL */}
      {orderModalProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-modal-title"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[1px] flex items-end md:items-center justify-center p-0 md:p-4"
        >
          <div className="w-full max-w-[420px] bg-light-surface rounded-t-[20px] md:rounded-[20px] p-4 shadow-xl flex flex-col gap-3">
            <header className="flex items-center justify-between gap-2">
              <h3 id="order-modal-title" className="font-title text-[17px] font-bold text-light-on-surface">
                {lang === 'hi' ? 'ऑर्डर बुक करें (Place Order)' : 'Place Product Order'}
              </h3>
              <button
                type="button"
                onClick={() => setOrderModalProduct(null)}
                aria-label="Close order dialog"
                className="w-9 h-9 inline-flex items-center justify-center rounded-full bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <form onSubmit={handleQuickOrderSubmit} className="flex flex-col gap-2.5">
              <div className="bg-amber-container text-on-amber-container rounded-[12px] px-3 py-2">
                <span className="font-label text-xs font-semibold text-on-amber-container">
                  {orderModalProduct}
                </span>
              </div>

              <label className="w-full flex flex-col gap-1">
                <span className="font-label text-[11px] font-semibold text-light-on-surface">
                  आपका नाम (Full Name)
                </span>
                <input
                  type="text"
                  required
                  value={orderName}
                  onChange={(e) => setOrderName(e.target.value)}
                  placeholder="नाम लिखें"
                  className="w-full px-3 py-2 rounded-[12px] bg-light-surface text-light-on-surface border border-light-outline-variant focus:border-crimson-red focus:ring-1 focus:ring-crimson-red font-body text-sm"
                />
              </label>

              <div className="grid grid-cols-2 gap-2">
                <label className="w-full flex flex-col gap-1">
                  <span className="font-label text-[11px] font-semibold text-light-on-surface">
                    मोबाइल (Mobile)
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    required
                    value={orderPhone}
                    onChange={(e) => setOrderPhone(e.target.value)}
                    placeholder="10-digit mobile"
                    className="w-full px-2.5 py-2 rounded-[12px] bg-light-surface text-light-on-surface border border-light-outline-variant focus:border-crimson-red focus:ring-1 focus:ring-crimson-red font-mono text-[13px] font-bold tabular-nums"
                  />
                </label>

                <label className="w-full flex flex-col gap-1">
                  <span className="font-label text-[11px] font-semibold text-light-on-surface">
                    मात्रा (Qty)
                  </span>
                  <select
                    value={orderQty}
                    onChange={(e) => setOrderQty(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-[12px] bg-light-surface text-light-on-surface border border-light-outline-variant focus:border-crimson-red focus:ring-1 focus:ring-crimson-red font-body text-sm"
                  >
                    <option value="1">1 Unit</option>
                    <option value="2">2 Units</option>
                    <option value="3">3 Units</option>
                  </select>
                </label>
              </div>

              <label className="w-full flex flex-col gap-1">
                <span className="font-label text-[11px] font-semibold text-light-on-surface">
                  गाँव / शहर का पता (Village / Address)
                </span>
                <input
                  type="text"
                  required
                  value={orderVillage}
                  onChange={(e) => setOrderVillage(e.target.value)}
                  placeholder="गाँव, तहसील व जिला लिखें"
                  className="w-full px-3 py-2 rounded-[12px] bg-light-surface text-light-on-surface border border-light-outline-variant focus:border-crimson-red focus:ring-1 focus:ring-crimson-red font-body text-sm"
                />
              </label>

              <button
                type="submit"
                className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[12px] bg-whatsapp text-on-whatsapp shadow-sm hover:opacity-95 cursor-pointer mt-1"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  check_circle
                </span>
                <span className="font-label text-sm font-bold text-on-whatsapp">
                  Confirm Order on WhatsApp
                </span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
