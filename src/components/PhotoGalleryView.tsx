import React, { useState } from 'react';
import { triggerExternalLink } from '../data/initialData';
import { GalleryPhoto, Language, PhotoCategory } from '../types';
import { ResilientImage } from './ResilientImage';

interface PhotoGalleryViewProps {
  lang: Language;
  onToggleLang: () => void;
  onBack: () => void;
  photos: GalleryPhoto[];
  onAddPhoto: (photo: Omit<GalleryPhoto, 'id'>) => void;
  onRemovePhoto: (photoId: string) => void;
  onShowToast: (msg: string) => void;
}

const FILTER_OPTIONS: Array<{ value: 'all' | PhotoCategory; label: string }> = [
  { value: 'all', label: 'All Photos' },
  { value: 'chakki', label: 'Aata Chakki' },
  { value: 'bus', label: 'Sleeper Bus' },
  { value: 'showroom', label: 'Showroom & QR' },
];

export function PhotoGalleryView({
  lang,
  onToggleLang,
  onBack,
  photos,
  onAddPhoto,
  onRemovePhoto,
  onShowToast,
}: PhotoGalleryViewProps) {
  const [selectedFilter, setSelectedFilter] = useState<'all' | PhotoCategory>('all');
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState<PhotoCategory>('chakki');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [previewPhoto, setPreviewPhoto] = useState<GalleryPhoto | null>(null);

  const visiblePhotos =
    selectedFilter === 'all'
      ? photos
      : photos.filter((p) => p.category === selectedFilter);

  const handleSavePhoto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption.trim() || !selectedFile) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result;
      if (typeof dataUrl !== 'string' || !dataUrl) return;
      onAddPhoto({
        caption: caption.trim(),
        category,
        imageUrl: dataUrl,
        shareText: `${caption.trim()} — साँवरिया ग्रुप (Sanwariya Group)`,
        isCustom: true,
      });
      setCaption('');
      setSelectedFile(null);
      setFileInputKey((k) => k + 1);
      onShowToast(lang === 'hi' ? 'फोटो गैलरी में सेव हुआ' : 'Photo saved to gallery');
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleSharePhoto = async (photo: GalleryPhoto) => {
    const text = photo.shareText || 'साँवरिया ग्रुप (Sanwariya Group)';
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Sanwariya Group Photo',
          text,
          url: window.location.href,
        });
        return;
      } catch {
        // Fallback below
      }
    }
    triggerExternalLink(`https://wa.me/?text=${encodeURIComponent(text)}`);
    onShowToast(lang === 'hi' ? 'WhatsApp पर शेयर खुल रहा है' : 'Opening WhatsApp share');
  };

  return (
    <div className="min-h-screen w-full bg-light-background flex flex-col pb-10">
      {/* CONTEXTUAL HEADER */}
      <header className="sticky top-0 z-30 bg-crimson-red bg-gradient-to-r from-crimson-red to-light-secondary text-on-crimson-red shadow-md">
        <div className="w-full max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface/20 text-on-crimson-red hover:bg-light-surface/30 transition-colors duration-150 shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                arrow_back
              </span>
            </button>
            <div className="min-w-0">
              <h1 className="font-headline text-base font-semibold text-on-crimson-red leading-tight truncate">
                {lang === 'hi' ? 'फोटो गैलरी (Gallery)' : 'Photo Gallery'}
              </h1>
              <p className="font-body text-xs font-medium text-on-crimson-red/90 truncate">
                {lang === 'hi'
                  ? 'फोटो सेव करें व WhatsApp शेयर करें'
                  : 'Save & Share Photos on WhatsApp'}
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
        {/* ADD / SAVE PHOTO CARD */}
        <article className="w-full bg-light-surface text-light-on-surface rounded-[20px] shadow-md border border-light-outline-variant/40 p-4 flex flex-col gap-3">
          <header className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span
                className="material-symbols-outlined text-[20px] text-crimson-red"
                aria-hidden="true"
              >
                add_a_photo
              </span>
              <h2 className="font-title text-[17px] font-bold text-light-on-surface">
                {lang === 'hi'
                  ? 'नया फोटो सेव करें (Save Photo)'
                  : 'Save New Photo'}
              </h2>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-crimson-container text-on-crimson-container shrink-0">
              <span className="font-label text-[11px] font-semibold text-on-crimson-container">
                Admin
              </span>
            </span>
          </header>

          <form onSubmit={handleSavePhoto} className="flex flex-col gap-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="w-full flex flex-col gap-1">
                <span className="font-label text-[11px] font-semibold text-light-on-surface">
                  {lang === 'hi' ? 'फोटो शीर्षक (Caption)' : 'Photo Caption'}
                </span>
                <input
                  type="text"
                  required
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="जैसे: नई आटा चक्की"
                  className="w-full px-3 py-2 rounded-[12px] bg-light-surface text-light-on-surface border border-light-outline-variant focus:border-crimson-red focus:ring-1 focus:ring-crimson-red font-body text-sm placeholder:text-light-outline"
                />
              </label>

              <label className="w-full flex flex-col gap-1">
                <span className="font-label text-[11px] font-semibold text-light-on-surface">
                  {lang === 'hi' ? 'श्रेणी (Category)' : 'Category'}
                </span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as PhotoCategory)}
                  className="w-full px-3 py-2 rounded-[12px] bg-light-surface text-light-on-surface border border-light-outline-variant focus:border-crimson-red focus:ring-1 focus:ring-crimson-red font-body text-sm"
                >
                  <option value="chakki">Aata Chakki</option>
                  <option value="bus">Sleeper Bus</option>
                  <option value="showroom">Showroom &amp; QR</option>
                </select>
              </label>
            </div>

            <label className="w-full flex flex-col gap-1">
              <span className="font-label text-[11px] font-semibold text-light-on-surface">
                {lang === 'hi' ? 'फोटो चुनें (Choose Photo)' : 'Select Photo'}
              </span>
              <input
                key={fileInputKey}
                type="file"
                accept="image/*"
                required
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="w-full font-body text-xs text-light-on-surface-variant"
              />
            </label>

            <button
              type="submit"
              className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[12px] bg-crimson-red text-on-crimson-red shadow-sm hover:opacity-95 transition-opacity duration-150 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                save
              </span>
              <span className="font-label text-xs font-semibold text-on-crimson-red">
                {lang === 'hi'
                  ? 'गैलरी में सेव करें / Save to Gallery'
                  : 'Save to Gallery'}
              </span>
            </button>
          </form>
        </article>

        {/* CATEGORY FILTER CHIPS */}
        <section aria-label="Filter Gallery Photos" className="flex flex-wrap gap-1.5">
          {FILTER_OPTIONS.map((opt) => {
            const isActive = selectedFilter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setSelectedFilter(opt.value)}
                className={`min-h-[36px] px-3 py-1 rounded-full transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-crimson-red text-on-crimson-red shadow-sm'
                    : 'bg-light-surface text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low'
                }`}
              >
                <span className="font-label text-[11px] font-semibold">
                  {opt.label}
                </span>
              </button>
            );
          })}
        </section>

        {/* 2-COLUMN / 3-COLUMN PHOTO GALLERY GRID */}
        <section aria-label="Saved Photos" className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-[17px] font-bold text-light-on-surface">
              {lang === 'hi'
                ? 'सेव किए गए फोटो (Saved Photos)'
                : 'Saved Photos'}
            </h2>
            <span className="font-label text-[11px] font-semibold text-light-on-surface-variant tabular-nums">
              {visiblePhotos.length} Photos
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 items-stretch">
            {visiblePhotos.map((photo) => (
              <article
                key={photo.id}
                className="bg-light-surface rounded-[20px] shadow-sm border border-light-outline-variant/50 overflow-hidden flex flex-col h-full relative"
              >
                {photo.isCustom && (
                  <button
                    type="button"
                    onClick={() => onRemovePhoto(photo.id)}
                    aria-label={`Remove ${photo.caption}`}
                    className="absolute top-2 right-2 z-10 w-7 h-7 rounded-full bg-black/65 text-white inline-flex items-center justify-center hover:bg-crimson-red transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      delete
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setPreviewPhoto(photo)}
                  className="w-full h-36 md:h-44 bg-light-surface-container-low overflow-hidden block cursor-pointer"
                >
                  <ResilientImage
                    src={photo.imageUrl}
                    alt={photo.caption}
                    fallbackIcon="photo"
                    fallbackLabel={photo.caption}
                  />
                </button>

                <div className="p-2.5 flex flex-col justify-between flex-1 gap-2">
                  <p className="font-label text-[11px] font-semibold text-light-on-surface text-pretty">
                    {photo.caption}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSharePhoto(photo)}
                    className="min-h-[36px] w-full inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-[10px] bg-whatsapp text-on-whatsapp shadow-sm hover:opacity-95 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      share
                    </span>
                    <span className="font-label text-[11px] font-semibold text-on-whatsapp">
                      WhatsApp
                    </span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      {/* FULL PHOTO PREVIEW MODAL */}
      {previewPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-modal-title"
          onClick={() => setPreviewPhoto(null)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] bg-light-surface rounded-[20px] overflow-hidden shadow-xl flex flex-col"
          >
            <header className="px-4 py-3 flex items-center justify-between gap-2 border-b border-light-outline-variant/40">
              <h3
                id="preview-modal-title"
                className="font-title text-[15px] font-bold text-light-on-surface truncate"
              >
                {previewPhoto.caption}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewPhoto(null)}
                aria-label="Close photo preview"
                className="w-8 h-8 inline-flex items-center justify-center rounded-full bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </header>
            <div className="w-full bg-light-surface-container-low min-h-[240px] flex items-center justify-center">
              <ResilientImage
                src={previewPhoto.imageUrl}
                alt={previewPhoto.caption}
                fallbackIcon="photo"
                fallbackLabel={previewPhoto.caption}
                className="w-full max-h-[420px] object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
