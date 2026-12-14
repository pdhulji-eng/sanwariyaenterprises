import React, { useState } from 'react';
import {
  CATALOG_FILTERS,
  OWNER_PHONE,
  buildWhatsAppLink,
} from '../data/initialData';
import { CatalogCategory, CatalogItem, Language } from '../types';
import { ResilientImage } from './ResilientImage';

interface DigitalCatalogSectionProps {
  lang: Language;
  items: CatalogItem[];
  customPhotos: Record<string, string>;
  isOwnerLoggedIn: boolean;
  onUpdatePhoto: (itemId: string, imageUrl: string) => void;
  onRemovePhoto: (itemId: string) => void;
}

function getCategoryBadgeLabel(category: CatalogItem['category']): string {
  if (category === 'flour_mills') return 'आटा चक्की • Flour Mills';
  if (category === 'electronics') return 'इलेक्ट्रॉनिक्स • Electronics';
  return 'साँवरिया ट्रैवल्स • Bus Booking';
}

function getFallbackIcon(category: CatalogItem['category']): string {
  if (category === 'flour_mills') return 'precision_manufacturing';
  if (category === 'electronics') return 'devices';
  return 'directions_bus';
}

function compressCatalogImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('File read failed'));
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        reject(new Error('Empty image'));
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const maxWidth = 800;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function DigitalCatalogSection({
  lang,
  items,
  customPhotos,
  isOwnerLoggedIn,
  onUpdatePhoto,
  onRemovePhoto,
}: DigitalCatalogSectionProps) {
  const [activeFilter, setActiveFilter] = useState<CatalogCategory>('all');

  const filteredItems =
    activeFilter === 'all'
      ? items
      : items.filter((item) => item.category === activeFilter);

  const handleFileChange = async (
    itemId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const compressed = await compressCatalogImage(file);
      onUpdatePhoto(itemId, compressed);
    } catch {
      // Ignore invalid image files
    }
  };

  return (
    <section
      id="digital-business-catalog"
      aria-label="Digital Business Catalog"
      className="flex flex-col gap-4 pt-1"
    >
      {/* Section Header */}
      <div className="bg-light-surface rounded-[20px] shadow-sm border border-light-outline-variant/40 p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-col gap-1">
            <span className="inline-flex self-start items-center gap-1 px-2.5 py-1 rounded-full bg-amber-container text-on-amber-container">
              <span
                className="material-symbols-outlined text-[14px]"
                aria-hidden="true"
              >
                menu_book
              </span>
              <span className="font-label text-[11px] font-semibold text-on-amber-container">
                Digital Business Catalog
              </span>
            </span>
            <h2 className="font-headline text-[18px] leading-[24px] font-bold text-light-on-surface mt-0.5">
              {lang === 'hi'
                ? 'डिजिटल कैटलॉग (Digital Business Catalog)'
                : 'Digital Business Catalog (डिजिटल कैटलॉग)'}
            </h2>
            <p className="font-body text-xs text-light-on-surface-variant">
              {lang === 'hi'
                ? 'आटा चक्की, इलेक्ट्रॉनिक्स व बस सेवाओं की सूची देखें और सीधे WhatsApp (9512845002) पर रेट पूछें।'
                : 'Browse Flour Mills, Electronics & Bus Booking services and inquire directly on WhatsApp (9512845002).'}
            </p>
          </div>
        </div>

        {/* Filter Buttons */}
        <div
          role="group"
          aria-label="Catalog category filters"
          className="flex flex-wrap gap-2"
        >
          {CATALOG_FILTERS.map((filter) => {
            const isSelected = activeFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => setActiveFilter(filter.id)}
                aria-pressed={isSelected}
                className={`min-h-[40px] px-3.5 py-2 rounded-[12px] font-label text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                  isSelected
                    ? 'bg-crimson-red text-on-crimson-red shadow-sm'
                    : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Product Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map((item) => {
          const customImage = customPhotos[item.id];
          const displayImage = customImage || item.imageUrl;
          const primaryTitle = lang === 'hi' ? item.titleHi : item.titleEn;
          const secondaryTitle = lang === 'hi' ? item.titleEn : item.titleHi;

          return (
            <article
              key={item.id}
              className="w-full bg-light-surface text-light-on-surface rounded-[20px] shadow-md border border-light-outline-variant/40 overflow-hidden flex flex-col justify-between"
            >
              <div>
                {/* Photo Area / Photo Slot */}
                <div className="relative w-full h-[180px] bg-light-surface-container-low overflow-hidden">
                  {displayImage ? (
                    <ResilientImage
                      src={displayImage}
                      alt={primaryTitle}
                      fallbackIcon={getFallbackIcon(item.category)}
                      fallbackLabel={primaryTitle}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full p-3 flex items-center justify-center">
                      <div className="w-full h-full rounded-[14px] border-2 border-dashed border-light-outline-variant bg-light-surface/70 flex flex-col items-center justify-center gap-1.5 px-3 text-center">
                        <span
                          className="material-symbols-outlined text-[30px] text-crimson-red/75"
                          aria-hidden="true"
                        >
                          add_a_photo
                        </span>
                        <span className="font-label text-xs font-bold text-light-on-surface">
                          फोटो लगाने की जगह
                        </span>
                        <span className="font-body text-[11px] font-medium text-light-on-surface-variant">
                          {item.placeholderLabelHi} • {item.placeholderLabelEn}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Category Badge */}
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/70 text-white font-label text-[10px] font-semibold">
                    {getCategoryBadgeLabel(item.category)}
                  </span>

                  {/* Owner-only Photo Attach / Change Controls */}
                  {isOwnerLoggedIn && (
                    <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5">
                      <label className="min-h-[30px] px-2.5 py-1 rounded-full bg-light-surface/95 text-crimson-red border border-light-outline-variant shadow-sm font-label text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer hover:bg-crimson-container transition-colors">
                        <span
                          className="material-symbols-outlined text-[14px]"
                          aria-hidden="true"
                        >
                          photo_camera
                        </span>
                        <span>
                          {displayImage
                            ? lang === 'hi'
                              ? 'फोटो बदलें'
                              : 'Change Photo'
                            : lang === 'hi'
                              ? 'फोटो लगाएं'
                              : 'Add Photo'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) => void handleFileChange(item.id, e)}
                        />
                      </label>
                      {customImage && (
                        <button
                          type="button"
                          onClick={() => onRemovePhoto(item.id)}
                          aria-label="Reset catalog photo"
                          title={lang === 'hi' ? 'फोटो हटाएं' : 'Remove photo'}
                          className="w-[30px] h-[30px] rounded-full bg-black/75 text-white inline-flex items-center justify-center cursor-pointer hover:bg-crimson-red transition-colors"
                        >
                          <span
                            className="material-symbols-outlined text-[15px]"
                            aria-hidden="true"
                          >
                            close
                          </span>
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Title & Bilingual Short Description */}
                <div className="p-4 flex flex-col gap-2">
                  <div>
                    <h3 className="font-title text-[15px] leading-[21px] font-bold text-light-on-surface text-balance">
                      {primaryTitle}
                    </h3>
                    <p className="font-label text-[11px] font-semibold text-crimson-red mt-0.5">
                      {secondaryTitle}
                    </p>
                  </div>

                  <div className="flex flex-col gap-1 border-t border-light-outline-variant/40 pt-2">
                    <p className="font-body text-xs leading-[18px] font-medium text-light-on-surface">
                      {item.summaryHi}
                    </p>
                    <p className="font-body text-[11px] leading-[16px] text-light-on-surface-variant">
                      {item.summaryEn}
                    </p>
                  </div>
                </div>
              </div>

              {/* Direct WhatsApp Rate Button (9512845002) */}
              <footer className="px-4 pb-4 pt-1">
                <a
                  href={buildWhatsAppLink(OWNER_PHONE, item.whatsappQuery)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-[12px] bg-whatsapp text-on-whatsapp shadow-sm hover:opacity-95 transition-opacity duration-150"
                >
                  <span
                    className="material-symbols-outlined text-[18px]"
                    aria-hidden="true"
                  >
                    chat
                  </span>
                  <span className="font-label text-xs sm:text-sm font-bold text-on-whatsapp whitespace-nowrap">
                    WhatsApp पर रेट पूछें
                  </span>
                </a>
              </footer>
            </article>
          );
        })}
      </div>
    </section>
  );
}
