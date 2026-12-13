import { OWNER_PHONE, OWNER_TEL_URL, OWNER_WHATSAPP_URL } from '../data/initialData';
import { Language } from '../types';

interface StickyBottomBarProps {
  lang: Language;
}

export function StickyBottomBar({ lang }: StickyBottomBarProps) {
  return (
    <nav
      aria-label="Quick Contact Actions"
      className="fixed bottom-0 left-0 right-0 z-40 pointer-events-none"
    >
      <div className="w-full max-w-[440px] md:max-w-[520px] mx-auto px-4 pb-0 md:pb-3 pointer-events-auto">
        <div className="bg-light-surface/95 backdrop-blur-md border-t md:border border-light-outline-variant/60 md:rounded-xl shadow-lg px-4 py-3 grid grid-cols-[1.2fr_1fr] gap-2.5">
          <a
            href={OWNER_TEL_URL}
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-crimson-red text-on-crimson-red shadow-sm hover:opacity-95 transition-opacity duration-150 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              call
            </span>
            <span className="font-label text-xs font-semibold text-on-crimson-red tabular-nums">
              {lang === 'hi'
                ? `Call Owner (${OWNER_PHONE})`
                : `Call (${OWNER_PHONE})`}
            </span>
          </a>

          <a
            href={OWNER_WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-whatsapp text-on-whatsapp shadow-sm hover:opacity-95 transition-opacity duration-150 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              chat
            </span>
            <span className="font-label text-xs font-semibold text-on-whatsapp">
              {lang === 'hi' ? 'Direct WhatsApp' : 'WhatsApp Chat'}
            </span>
          </a>
        </div>
      </div>
    </nav>
  );
}
