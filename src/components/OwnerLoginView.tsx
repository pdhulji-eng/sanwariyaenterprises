import React, { useState } from 'react';
import { OWNER_PHONE, buildWhatsAppLink } from '../data/initialData';
import { Language } from '../types';

interface OwnerLoginViewProps {
  lang: Language;
  onToggleLang: () => void;
  onBackHome: () => void;
  onLoginSuccess: (remember: boolean) => void;
}

export function OwnerLoginView({
  lang,
  onToggleLang,
  onBackHome,
  onLoginSuccess,
}: OwnerLoginViewProps) {
  const [mobile, setMobile] = useState(OWNER_PHONE);
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [remember, setRemember] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mobile.trim() || !pin.trim()) return;
    setIsLoggingIn(true);
    window.setTimeout(() => {
      onLoginSuccess(remember);
    }, 450);
  };

  return (
    <div className="min-h-screen w-full bg-light-background flex flex-col">
      {/* TOP BRAND HEADER */}
      <header className="bg-crimson-red bg-gradient-to-r from-crimson-red to-light-secondary text-on-crimson-red shadow-md rounded-b-[20px]">
        <div className="w-full max-w-md mx-auto px-4 pt-4 pb-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <button
              type="button"
              onClick={onBackHome}
              aria-label="Back to Sanwariya Group home"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface/20 text-on-crimson-red hover:bg-light-surface/30 transition-colors duration-150 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                arrow_back
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleLang}
              aria-label="Toggle Hindi and English language"
              className="min-h-[36px] px-3 py-1 rounded-full bg-light-surface text-crimson-red shadow-sm hover:bg-crimson-container transition-colors duration-150 cursor-pointer"
            >
              <span className="font-label text-xs font-semibold text-crimson-red whitespace-nowrap">
                {lang === 'hi' ? 'हिंदी / EN' : 'EN / हिंदी'}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-[16px] bg-light-surface text-crimson-red flex items-center justify-center shadow-sm shrink-0">
              <span
                className="material-symbols-outlined text-[28px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                admin_panel_settings
              </span>
            </div>
            <div className="min-w-0">
              <h1 className="font-headline text-[18px] leading-[24px] font-bold text-on-crimson-red">
                {lang === 'hi'
                  ? 'साँवरिया ग्रुप (Owner Panel)'
                  : 'Sanwariya Group (Owner Panel)'}
              </h1>
              <p className="font-body text-xs font-medium text-on-crimson-red/90 mt-0.5">
                {lang === 'hi'
                  ? 'नयागांव (आसपुर) • सागवाड़ा'
                  : 'Nayagaon (Aspur) • Sagwara'}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* AUTH LOGIN CARD */}
      <main className="flex-1 w-full max-w-md mx-auto px-4 -mt-4 pb-8 flex flex-col justify-between gap-5">
        <article className="w-full bg-light-surface text-light-on-surface rounded-[20px] shadow-md border border-light-outline-variant/40 p-5 flex flex-col gap-4">
          <header className="flex flex-col gap-1">
            <span className="inline-flex self-start items-center gap-1 px-2.5 py-1 rounded-full bg-amber-container text-on-amber-container">
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                lock
              </span>
              <span className="font-label text-[11px] font-semibold text-on-amber-container">
                {lang === 'hi' ? 'ओनर एडमिन लॉगिन' : 'Owner Admin Access'}
              </span>
            </span>
            <h2 className="font-title text-[17px] font-bold text-light-on-surface mt-1">
              {lang === 'hi'
                ? 'अपने बिजनेस अकाउंट में लॉगिन करें'
                : 'Sign in to Manage Business'}
            </h2>
            <p className="font-body text-xs font-medium text-light-on-surface-variant">
              {lang === 'hi'
                ? 'लाइव ऑफर, आटा चक्की रेट व बस बुकिंग अपडेट करने के लिए लॉगिन करें।'
                : 'Update live notices, product rates, and daily bus seat inquiries.'}
            </p>
          </header>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            {/* Owner Mobile Number */}
            <label className="w-full flex flex-col gap-1">
              <span className="font-label text-xs font-semibold text-light-on-surface">
                {lang === 'hi'
                  ? 'मोबाइल नंबर (Owner Mobile)'
                  : 'Owner Mobile Number'}
              </span>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3 pointer-events-none"
                >
                  call
                </span>
                <input
                  type="tel"
                  inputMode="numeric"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="10-digit mobile number"
                  required
                  className="w-full pl-10 pr-3 py-2.5 rounded-[12px] bg-light-surface text-light-on-surface border border-light-outline-variant focus:border-crimson-red focus:ring-1 focus:ring-crimson-red font-mono text-[13px] font-bold tabular-nums placeholder:text-light-outline"
                />
              </div>
            </label>

            {/* Password / PIN with Reveal */}
            <label className="w-full flex flex-col gap-1">
              <span className="font-label text-xs font-semibold text-light-on-surface">
                {lang === 'hi'
                  ? 'पासवर्ड / पिन (Password or PIN)'
                  : 'Password / 4-Digit PIN'}
              </span>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3 pointer-events-none"
                >
                  key
                </span>
                <input
                  type={showPin ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="••••••"
                  required
                  className="w-full pl-10 pr-11 py-2.5 rounded-[12px] bg-light-surface text-light-on-surface border border-light-outline-variant focus:border-crimson-red focus:ring-1 focus:ring-crimson-red font-body text-sm placeholder:text-light-outline"
                />
                <button
                  type="button"
                  onClick={() => setShowPin((prev) => !prev)}
                  aria-label={showPin ? 'Hide password' : 'Show password'}
                  className="absolute right-2 w-8 h-8 inline-flex items-center justify-center rounded-md text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {showPin ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </label>

            {/* Remember & Forgot PIN */}
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="w-4 h-4 rounded border-light-outline-variant text-crimson-red focus:ring-crimson-red"
                />
                <span className="font-body text-xs font-medium text-light-on-surface-variant">
                  {lang === 'hi' ? 'लॉगिन याद रखें' : 'Remember device'}
                </span>
              </label>

              <a
                href={buildWhatsAppLink(OWNER_PHONE, 'Reset Owner PIN Request')}
                target="_blank"
                rel="noopener noreferrer"
                className="font-label text-xs font-semibold text-crimson-red hover:underline"
              >
                {lang === 'hi' ? 'पिन भूल गए?' : 'Forgot PIN?'}
              </a>
            </div>

            {/* Feedback message */}
            {isLoggingIn && (
              <div
                role="status"
                className="p-3 rounded-[12px] bg-whatsapp-container text-on-whatsapp-container flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  check_circle
                </span>
                <span className="font-body text-xs font-medium text-on-whatsapp-container">
                  {lang === 'hi'
                    ? 'लॉगिन सफल! ओनर डैशबोर्ड खुल रहा है...'
                    : 'Login successful! Opening Owner Dashboard...'}
                </span>
              </div>
            )}

            {/* Primary Login Button */}
            <button
              type="submit"
              disabled={isLoggingIn}
              className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[12px] bg-crimson-red text-on-crimson-red shadow-sm hover:opacity-95 active:scale-[0.99] transition-all duration-150 cursor-pointer disabled:opacity-75"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                login
              </span>
              <span className="font-label text-sm font-bold text-on-crimson-red">
                {lang === 'hi'
                  ? 'लॉगिन करें / Sign In'
                  : 'Sign In to Owner Panel'}
              </span>
            </button>
          </form>
        </article>

        {/* Footer Return Link */}
        <div className="flex flex-col items-center gap-2 text-center pt-2">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-light-on-surface-variant hover:text-crimson-red transition-colors duration-150 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              storefront
            </span>
            <span className="font-label text-xs font-semibold">
              {lang === 'hi'
                ? 'कस्टमर ऐप होम पर वापस जाएं'
                : 'Return to Customer App'}
            </span>
          </button>
          <p className="font-body text-xs font-medium text-light-on-surface-variant">
            Sanwariya Enterprises &amp; Travels • Sagwara
          </p>
        </div>
      </main>
    </div>
  );
}
