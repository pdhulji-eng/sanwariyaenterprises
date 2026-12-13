import React, { useRef, useState } from 'react';
import {
  BUS_ROUTES,
  OWNER_PHONE,
  TRAVELS_BANNER_IMAGE,
  buildWhatsAppLink,
  triggerExternalLink,
} from '../data/initialData';
import { Language } from '../types';
import { ResilientImage } from './ResilientImage';
import { StickyBottomBar } from './StickyBottomBar';

interface BusTimetableViewProps {
  lang: Language;
  onToggleLang: () => void;
  onBack: () => void;
  onShowToast: (msg: string) => void;
}

const FILTER_CITIES = ['all', 'Mumbai', 'Ahmedabad', 'Surat', 'Indore', 'Rajkot', 'Jaipur'];

export function BusTimetableView({
  lang,
  onToggleLang,
  onBack,
  onShowToast,
}: BusTimetableViewProps) {
  const [selectedCity, setSelectedCity] = useState('all');
  const [busRoute, setBusRoute] = useState(BUS_ROUTES[0].routeValue);
  const [busDate, setBusDate] = useState('2026-12-14');
  const [busSeats, setBusSeats] = useState('1');
  const [passengerName, setPassengerName] = useState('');

  const formSectionRef = useRef<HTMLElement>(null);
  const passengerInputRef = useRef<HTMLInputElement>(null);

  const visibleRoutes =
    selectedCity === 'all'
      ? BUS_ROUTES
      : BUS_ROUTES.filter((r) => r.city === selectedCity);

  const handleSelectRoute = (routeValue: string) => {
    setBusRoute(routeValue);
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => {
      passengerInputRef.current?.focus();
    }, 350);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = passengerName.trim() || 'Passenger';
    const msg =
      `Bus Seat Booking Inquiry\n` +
      `Route: ${busRoute}\n` +
      `Date: ${busDate}\n` +
      `Seats: ${busSeats}\n` +
      `Passenger: ${name}`;
    triggerExternalLink(buildWhatsAppLink(OWNER_PHONE, msg));
    onShowToast(
      lang === 'hi'
        ? 'बस सीट बुकिंग WhatsApp पर खुल रही है'
        : 'Opening bus seat booking on WhatsApp'
    );
  };

  return (
    <div className="min-h-screen w-full bg-light-background flex flex-col pb-28">
      {/* CONTEXTUAL HEADER */}
      <header className="sticky top-0 z-30 bg-crimson-red bg-gradient-to-r from-crimson-red to-light-secondary text-on-crimson-red shadow-md">
        <div className="w-full max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to Sanwariya Group home"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface/20 text-on-crimson-red hover:bg-light-surface/30 transition-colors duration-150 shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                arrow_back
              </span>
            </button>
            <div className="min-w-0">
              <h1 className="font-headline text-base font-semibold text-on-crimson-red leading-tight truncate">
                {lang === 'hi' ? 'बस समय सारणी व बुकिंग' : 'Bus Timetable & Booking'}
              </h1>
              <p className="font-body text-xs font-medium text-on-crimson-red/90 truncate">
                {lang === 'hi'
                  ? 'साँवरिया / आशापुरा ट्रैवल्स'
                  : 'Sanwariya / Ashapura Travels'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleLang}
            aria-label="Toggle Hindi and English language"
            className="min-h-[36px] px-3 py-1 rounded-full bg-light-surface text-crimson-red shadow-sm hover:bg-crimson-container transition-colors duration-150 shrink-0 cursor-pointer"
          >
            <span className="font-label text-xs font-semibold text-crimson-red whitespace-nowrap">
              {lang === 'hi' ? 'हिंदी / EN' : 'EN / हिंदी'}
            </span>
          </button>
        </div>
      </header>

      <main className="w-full max-w-5xl mx-auto px-4 pt-4 flex flex-col gap-4">
        {/* TRAVEL BANNER (200px) */}
        <section aria-label="Sleeper Bus Service Banner">
          <div className="relative w-full h-[200px] md:h-[240px] rounded-[20px] overflow-hidden shadow-md bg-light-surface-container">
            <ResilientImage
              src={TRAVELS_BANNER_IMAGE}
              alt="Sanwariya / Ashapura Travels Daily Sleeper Bus"
              fallbackIcon="directions_bus"
              fallbackLabel="साँवरिया / आशापुरा ट्रैवल्स"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent flex flex-col justify-end p-4 md:p-6">
              <span className="font-label text-xs font-semibold text-amber-container">
                Daily AC / Non-AC Sleeper
              </span>
              <h2 className="font-headline text-base md:text-xl font-semibold text-white">
                {lang === 'hi'
                  ? 'सागवाड़ा • नयागांव (आसपुर) से सीधी बस'
                  : 'Direct Sleeper Bus from Sagwara & Nayagaon'}
              </h2>
            </div>
          </div>
        </section>

        {/* ROUTE FILTER CHIPS */}
        <section aria-label="Filter Routes" className="flex flex-wrap gap-1.5">
          {FILTER_CITIES.map((city) => {
            const isActive = selectedCity === city;
            return (
              <button
                key={city}
                type="button"
                onClick={() => setSelectedCity(city)}
                className={`min-h-[36px] px-3 py-1 rounded-full transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-crimson-red text-on-crimson-red shadow-sm'
                    : 'bg-light-surface text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low'
                }`}
              >
                <span className="font-label text-[11px] font-semibold">
                  {city === 'all' ? 'All Routes' : city}
                </span>
              </button>
            );
          })}
        </section>

        {/* DAILY ROUTE TIMETABLE LIST */}
        <section aria-label="Daily Route Timetable" className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-[17px] font-bold text-light-on-surface">
              {lang === 'hi'
                ? 'दैनिक बस समय सारणी (Timetable)'
                : 'Daily Bus Timetable'}
            </h2>
            <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
              Daily Service
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {visibleRoutes.map((route) => (
              <article
                key={route.id}
                className="w-full bg-light-surface text-light-on-surface rounded-[20px] shadow-sm border border-light-outline-variant/50 p-4 flex flex-col gap-3 justify-between"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-title text-[15px] font-bold text-light-on-surface">
                      {route.title}
                    </h3>
                    <p className="font-body text-xs font-medium text-light-on-surface-variant">
                      {route.subtitleHi}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-amber-container text-on-amber-container shrink-0">
                    <span className="font-label text-[11px] font-semibold text-on-amber-container">
                      {route.coachType}
                    </span>
                  </span>
                </div>

                <div className="grid grid-cols-3 items-center gap-1.5 bg-light-surface-container-low rounded-[16px] p-2.5">
                  <div>
                    <span className="font-label text-[11px] font-semibold text-light-on-surface-variant block">
                      Departure
                    </span>
                    <span className="font-title text-[15px] font-bold text-crimson-red tabular-nums">
                      {route.departure}
                    </span>
                  </div>
                  <div className="flex flex-col items-center">
                    <span
                      className="material-symbols-outlined text-[18px] text-light-outline"
                      aria-hidden="true"
                    >
                      arrow_forward
                    </span>
                    <span className="font-label text-[11px] font-semibold text-light-on-surface-variant tabular-nums">
                      {route.duration}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-label text-[11px] font-semibold text-light-on-surface-variant block">
                      Arrival
                    </span>
                    <span className="font-title text-[15px] font-bold text-light-on-surface tabular-nums">
                      {route.arrival}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="font-title text-[15px] font-bold text-whatsapp tabular-nums">
                    {route.fare}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSelectRoute(route.routeValue)}
                    className="min-h-[40px] px-3.5 py-2 rounded-[12px] bg-crimson-red text-on-crimson-red shadow-sm hover:opacity-95 transition-opacity duration-150 cursor-pointer"
                  >
                    <span className="font-label text-xs font-semibold text-on-crimson-red">
                      Book Seat
                    </span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* BUS SEAT BOOKING INQUIRY FORM */}
        <section ref={formSectionRef} aria-label="Seat Booking Form">
          <article className="w-full bg-light-surface text-light-on-surface rounded-[20px] shadow-md border border-light-outline-variant/40 p-4 md:p-5 flex flex-col gap-3">
            <header className="flex flex-col gap-1">
              <h3 className="font-title text-[17px] font-bold text-light-on-surface">
                Bus Seat Booking Inquiry
              </h3>
              <p className="font-body text-xs font-medium text-light-on-surface-variant">
                {lang === 'hi'
                  ? 'सीट कन्फर्म करने के लिए विवरण भरें'
                  : 'Fill details to confirm your sleeper seat on WhatsApp'}
              </p>
            </header>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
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
              </div>

              <label className="w-full flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-light-on-surface">
                  Passenger Name (यात्री का नाम)
                </span>
                <input
                  ref={passengerInputRef}
                  type="text"
                  value={passengerName}
                  onChange={(e) => setPassengerName(e.target.value)}
                  placeholder="यात्री का नाम लिखें / Enter full name"
                  className="w-full px-3 py-2.5 rounded-[12px] bg-light-surface text-light-on-surface border border-light-outline-variant focus:border-crimson-red focus:ring-1 focus:ring-crimson-red font-body text-sm placeholder:text-light-outline"
                />
              </label>

              <button
                type="submit"
                className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[12px] bg-whatsapp text-on-whatsapp shadow-sm hover:opacity-95 transition-opacity duration-150 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  confirmation_number
                </span>
                <span className="font-label text-sm font-bold text-on-whatsapp">
                  Book Seat on WhatsApp
                </span>
              </button>
            </form>
          </article>
        </section>
      </main>

      <StickyBottomBar lang={lang} />
    </div>
  );
}
