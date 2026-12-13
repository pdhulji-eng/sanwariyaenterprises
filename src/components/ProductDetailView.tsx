import { useState } from 'react';
import { OWNER_PHONE, buildWhatsAppLink } from '../data/initialData';
import { AdminProductsState, Language, ProductItem } from '../types';
import { ResilientImage } from './ResilientImage';
import { StickyBottomBar } from './StickyBottomBar';

interface ProductDetailViewProps {
  lang: Language;
  onToggleLang: () => void;
  product: ProductItem;
  adminProducts: AdminProductsState;
  onBack: () => void;
}

export function ProductDetailView({
  lang,
  onToggleLang,
  product,
  adminProducts,
  onBack,
}: ProductDetailViewProps) {
  const defaultOption =
    product.emiOptions.find((o) => o.popular) || product.emiOptions[0];
  const [selectedEmiId, setSelectedEmiId] = useState(defaultOption.id);

  const selectedPlan =
    product.emiOptions.find((o) => o.id === selectedEmiId) || defaultOption;

  const customTitle = adminProducts[product.id]?.title;
  const displayTitle =
    customTitle || (lang === 'hi' ? product.titleHi : product.titleEn);

  const whatsappUrl = buildWhatsAppLink(
    OWNER_PHONE,
    `Hello Sanwariya Enterprises, I want EMI details for ${displayTitle} - ${selectedPlan.planString}`
  );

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
                {lang === 'hi' ? 'प्रोडक्ट विवरण' : 'Product Details'}
              </h1>
              <p className="font-body text-xs font-medium text-on-crimson-red/90 truncate">
                {lang === 'hi'
                  ? 'साँवरिया ईन्टरप्राईजेज • सागवाड़ा'
                  : 'Sanwariya Enterprises • Sagwara'}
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

      <main className="w-full max-w-5xl mx-auto px-4 pt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* PRODUCT HERO CARD */}
        <article className="lg:col-span-5 w-full bg-light-surface text-light-on-surface rounded-[20px] shadow-md border border-light-outline-variant/40 overflow-hidden flex flex-col">
          <div className="w-full h-[260px] md:h-[300px] bg-light-surface-container-low overflow-hidden">
            <ResilientImage
              src={product.imageUrl}
              alt={displayTitle}
              fallbackIcon="precision_manufacturing"
              fallbackLabel={displayTitle}
            />
          </div>

          <div className="p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                role="status"
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-whatsapp-container text-on-whatsapp-container"
              >
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  verified
                </span>
                <span className="font-label text-[11px] font-semibold text-on-whatsapp-container">
                  {product.badgeText}
                </span>
              </span>
            </div>

            <header className="flex flex-col gap-1">
              <h2 className="font-title text-[17px] leading-[24px] font-bold text-light-on-surface text-balance">
                {displayTitle}
              </h2>
              <p className="font-body text-sm text-light-on-surface-variant text-pretty">
                {lang === 'hi' ? product.descriptionHi : product.descriptionEn}
              </p>
            </header>

            {/* Key Highlights */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              {product.highlights.map((hl) => (
                <div
                  key={hl.label}
                  className="bg-light-surface-container-low rounded-[12px] p-2.5 flex flex-col items-center text-center gap-1"
                >
                  <span
                    className={`material-symbols-outlined text-[20px] ${hl.colorClass}`}
                    aria-hidden="true"
                  >
                    {hl.icon}
                  </span>
                  <span className="font-label text-[11px] font-semibold text-light-on-surface">
                    {hl.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </article>

        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* TECHNICAL SPECIFICATIONS CARD */}
          <article className="w-full bg-light-surface text-light-on-surface rounded-[20px] shadow-md border border-light-outline-variant/40 p-4 flex flex-col gap-3">
            <header className="flex items-center gap-2">
              <span
                className="material-symbols-outlined text-[20px] text-crimson-red"
                aria-hidden="true"
              >
                tune
              </span>
              <h3 className="font-title text-[17px] font-bold text-light-on-surface">
                {lang === 'hi'
                  ? 'टेक्निकल स्पेसिफिकेशन (Specifications)'
                  : 'Technical Specifications'}
              </h3>
            </header>

            <dl className="flex flex-col divide-y divide-light-outline-variant/40">
              {product.specs.map((spec, index) => {
                const valueColor =
                  spec.highlight === 'crimson'
                    ? 'text-crimson-red'
                    : spec.highlight === 'whatsapp'
                      ? 'text-whatsapp'
                      : 'text-light-on-surface';

                return (
                  <div
                    key={spec.labelEn}
                    className={`${
                      index === product.specs.length - 1 ? 'pt-2.5' : 'py-2.5'
                    } flex items-center justify-between gap-3`}
                  >
                    <dt className="font-body text-sm text-light-on-surface-variant">
                      {lang === 'hi' ? spec.labelHi : spec.labelEn}
                    </dt>
                    <dd
                      className={`font-label text-xs font-semibold tabular-nums text-right ${valueColor}`}
                    >
                      {spec.value}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </article>

          {/* EASY EMI OPTIONS CARD */}
          <article className="w-full bg-light-surface text-light-on-surface rounded-[20px] shadow-md border border-light-outline-variant/40 p-4 flex flex-col gap-3">
            <header className="flex items-start justify-between gap-2">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5">
                  <span
                    className="material-symbols-outlined text-[20px] text-saffron-amber"
                    aria-hidden="true"
                  >
                    payments
                  </span>
                  <h3 className="font-title text-[17px] font-bold text-light-on-surface">
                    {lang === 'hi'
                      ? 'आसान किस्तों (EMI) की सुविधा'
                      : 'Easy Monthly EMI Options'}
                  </h3>
                </div>
                <p className="font-body text-xs font-medium text-light-on-surface-variant">
                  {lang === 'hi'
                    ? 'आधार कार्ड व पैन कार्ड पर तुरंत लोन / EMI उपलब्ध'
                    : 'Instant approval with Aadhaar & PAN Card'}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-amber-container text-on-amber-container shrink-0">
                <span className="font-label text-[11px] font-semibold text-on-amber-container">
                  0% Down
                </span>
              </span>
            </header>

            {/* EMI Tenure Selector */}
            <div
              role="radiogroup"
              aria-label="Select EMI tenure"
              className="grid grid-cols-2 gap-2.5"
            >
              {product.emiOptions.map((option) => {
                const isSelected = option.id === selectedEmiId;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSelectedEmiId(option.id)}
                    className={`p-3 rounded-[16px] text-left flex flex-col gap-1 transition-colors duration-150 cursor-pointer ${
                      isSelected
                        ? 'border-2 border-crimson-red bg-crimson-container/40'
                        : 'border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container'
                    }`}
                  >
                    <span
                      className={`font-label text-[11px] font-semibold ${
                        isSelected ? 'text-crimson-red' : 'text-light-on-surface-variant'
                      }`}
                    >
                      {option.label}
                    </span>
                    <span className="font-title text-[15px] font-bold text-light-on-surface tabular-nums">
                      {option.monthlyAmount}
                    </span>
                  </button>
                );
              })}
            </div>

            <footer className="pt-1">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[12px] bg-whatsapp text-on-whatsapp shadow-sm hover:opacity-95 transition-opacity duration-150"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  chat
                </span>
                <span className="font-label text-sm font-bold text-on-whatsapp">
                  {lang === 'hi'
                    ? 'EMI व रेट पूछें / WhatsApp Inquiry'
                    : 'Inquire EMI & Rate on WhatsApp'}
                </span>
              </a>
            </footer>
          </article>
        </div>
      </main>

      <StickyBottomBar lang={lang} />
    </div>
  );
}
