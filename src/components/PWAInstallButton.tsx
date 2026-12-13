import { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Language } from '../types';

interface PWAInstallButtonProps {
  lang: Language;
  variant?: 'banner' | 'compact';
}

export function PWAInstallButton({
  lang,
  variant = 'banner',
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, isMobile, install } =
    usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  if (isInstalled || dismissed) {
    return null;
  }

  // Show when native prompt is ready, or on iOS/mobile so mobile users always have a working install action
  if (!isInstallable && !isIOS && !isMobile) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      const result = await install();
      if (result === 'unavailable') {
        setShowGuide(true);
      }
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      {variant === 'compact' ? (
        <button
          type="button"
          onClick={handleInstallClick}
          className="min-h-[34px] px-2.5 py-1 rounded-full bg-amber-container text-on-amber-container text-[11px] font-semibold inline-flex items-center gap-1 shadow-sm hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
            download
          </span>
          <span>{lang === 'hi' ? 'ऐप इंस्टॉल' : 'Install'}</span>
        </button>
      ) : (
        <div className="w-full bg-light-surface rounded-[16px] border border-light-outline-variant/50 shadow-sm p-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <img
              src="/pwa-192x192.png"
              alt="Sanwariya Enterprises icon"
              className="w-10 h-10 rounded-[10px] shrink-0 border border-light-outline-variant/30"
            />
            <div className="min-w-0">
              <p className="font-title text-sm font-bold text-light-on-surface truncate">
                Sanwariya Enterprises
              </p>
              <p className="font-body text-xs text-light-on-surface-variant truncate">
                {lang === 'hi'
                  ? 'मोबाइल होम स्क्रीन पर ऐप इंस्टॉल करें'
                  : 'Install app on your mobile home screen'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleInstallClick}
              className="min-h-[40px] px-3.5 py-2 rounded-[12px] bg-crimson-red text-on-crimson-red font-label text-xs font-semibold shadow-sm hover:opacity-95 transition-opacity inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                install_mobile
              </span>
              <span>{lang === 'hi' ? 'इंस्टॉल करें' : 'Install App'}</span>
            </button>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Dismiss install banner"
              className="w-8 h-8 rounded-full inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        </div>
      )}

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          onClick={() => setShowGuide(false)}
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/60 p-0 md:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[400px] rounded-t-[20px] md:rounded-[20px] bg-light-surface p-5 shadow-xl flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <img
                  src="/pwa-192x192.png"
                  alt="Sanwariya Enterprises"
                  className="w-10 h-10 rounded-[10px]"
                />
                <div>
                  <h3
                    id="pwa-guide-title"
                    className="font-title text-base font-bold text-light-on-surface"
                  >
                    {lang === 'hi'
                      ? 'Sanwariya Enterprises इंस्टॉल करें'
                      : 'Install Sanwariya Enterprises'}
                  </h3>
                  <p className="font-body text-xs text-light-on-surface-variant">
                    {isIOS ? 'iPhone / iPad (Safari)' : 'Android / Mobile Browser'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="w-8 h-8 rounded-full bg-light-surface-container text-light-on-surface inline-flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {isIOS ? (
              <ol className="flex flex-col gap-2 text-sm text-light-on-surface bg-light-surface-container-low rounded-[14px] p-3.5">
                <li className="flex items-start gap-2">
                  <span className="font-bold text-crimson-red">1.</span>
                  <span>
                    {lang === 'hi'
                      ? 'Safari के नीचे Share आइकन पर टैप करें।'
                      : 'Tap the Share icon in the Safari toolbar.'}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-crimson-red">2.</span>
                  <span>
                    {lang === 'hi'
                      ? 'नीचे स्क्रॉल करके "Add to Home Screen" चुनें।'
                      : 'Scroll down and tap "Add to Home Screen".'}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-crimson-red">3.</span>
                  <span>
                    {lang === 'hi'
                      ? 'ऊपर दाईं ओर "Add" पर टैप करें।'
                      : 'Tap "Add" in the top right corner.'}
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="flex flex-col gap-2 text-sm text-light-on-surface bg-light-surface-container-low rounded-[14px] p-3.5">
                <li className="flex items-start gap-2">
                  <span className="font-bold text-crimson-red">1.</span>
                  <span>
                    {lang === 'hi'
                      ? 'ब्राउज़र के ऊपर दाईं ओर मेनू (⋮) पर टैप करें।'
                      : 'Tap the browser menu (⋮) in the top right corner.'}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-crimson-red">2.</span>
                  <span>
                    {lang === 'hi'
                      ? '"Install app" या "Add to Home screen" चुनें।'
                      : 'Select "Install app" or "Add to Home screen".'}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-crimson-red">3.</span>
                  <span>
                    {lang === 'hi'
                      ? 'होम स्क्रीन पर ऐप जोड़ने के लिए "Install" दबाएं।'
                      : 'Confirm by tapping "Install".'}
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="min-h-[44px] w-full rounded-[12px] bg-crimson-red text-on-crimson-red font-label text-sm font-semibold cursor-pointer"
            >
              {lang === 'hi' ? 'ठीक है' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
