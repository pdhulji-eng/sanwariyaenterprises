import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { Language } from '../types';

interface OfflineIndicatorProps {
  lang: Language;
}

export function OfflineIndicator({ lang }: OfflineIndicatorProps) {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 left-4 z-50 flex items-center gap-2 rounded-[12px] bg-saffron-amber px-3 py-1.5 text-xs font-semibold text-white shadow-lg"
    >
      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
        cloud_off
      </span>
      <span>
        {lang === 'hi'
          ? 'ऑफ़लाइन मोड — सेव किया डेटा दिख रहा है'
          : 'Offline Mode — Cached data active'}
      </span>
    </div>
  );
}
