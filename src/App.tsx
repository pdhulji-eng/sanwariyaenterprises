import { useEffect, useState } from 'react';
import { BusTimetableView } from './components/BusTimetableView';
import { HomeView } from './components/HomeView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OwnerDashboardView } from './components/OwnerDashboardView';
import { OwnerLoginView } from './components/OwnerLoginView';
import { PhotoGalleryView } from './components/PhotoGalleryView';
import { ProductDetailView } from './components/ProductDetailView';
import {
  DEFAULT_LIVE_OFFER_HI,
  INITIAL_BANK_DETAILS,
  INITIAL_BOOKINGS,
  INITIAL_CUSTOMERS,
  INITIAL_GALLERY_PHOTOS,
  INITIAL_PRODUCTS,
} from './data/initialData';
import {
  AdminProductsState,
  AppView,
  BankDetails,
  BusBooking,
  CustomerEntry,
  GalleryPhoto,
  HomeTab,
  Language,
} from './types';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or sandbox restrictions
  }
}

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [previousView, setPreviousView] = useState<AppView>('home');
  const [lang, setLang] = useState<Language>('hi');
  const [homeTab, setHomeTab] = useState<HomeTab>('enterprises');
  const [selectedProductId, setSelectedProductId] = useState<string>(
    INITIAL_PRODUCTS[0].id
  );
  const [isOwnerLoggedIn, setIsOwnerLoggedIn] = useState<boolean>(() =>
    readStorage<boolean>('sanwariya_owner_session', false)
  );

  // Synced business state (persisted in localStorage)
  const [liveOffer, setLiveOffer] = useState<string>(() => {
    try {
      return localStorage.getItem('sanwariya_live_offer') || DEFAULT_LIVE_OFFER_HI;
    } catch {
      return DEFAULT_LIVE_OFFER_HI;
    }
  });

  const [adminProducts, setAdminProducts] = useState<AdminProductsState>(() =>
    readStorage<AdminProductsState>('sanwariya_products_admin', {})
  );

  const [customers, setCustomers] = useState<CustomerEntry[]>(() =>
    readStorage<CustomerEntry[]>('sanwariya_customers', INITIAL_CUSTOMERS)
  );

  const [bookings, setBookings] = useState<BusBooking[]>(() =>
    readStorage<BusBooking[]>('sanwariya_bus_bookings', INITIAL_BOOKINGS)
  );

  const [galleryPhotos, setGalleryPhotos] = useState<GalleryPhoto[]>(() =>
    readStorage<GalleryPhoto[]>('sanwariya_gallery_photos', INITIAL_GALLERY_PHOTOS)
  );

  const [bankDetails, setBankDetails] = useState<BankDetails>(() =>
    readStorage<BankDetails>('sanwariya_bank_details', INITIAL_BANK_DETAILS)
  );

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'sanwariya_bus_bookings' && e.newValue) {
        try {
          setBookings(JSON.parse(e.newValue) as BusBooking[]);
        } catch {
          // Ignore malformed storage data
        }
      } else if (e.key === 'sanwariya_customers' && e.newValue) {
        try {
          setCustomers(JSON.parse(e.newValue) as CustomerEntry[]);
        } catch {
          // Ignore malformed storage data
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = window.setTimeout(() => setToastMsg(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  const navigateTo = (nextView: AppView, productId?: string) => {
    if (productId) {
      setSelectedProductId(productId);
    }
    if (nextView === 'owner-login' && isOwnerLoggedIn) {
      setPreviousView(view);
      setView('owner-dashboard');
      window.scrollTo({ top: 0 });
      return;
    }
    setPreviousView(view);
    setView(nextView);
    window.scrollTo({ top: 0 });
  };

  const handleToggleLang = () => {
    setLang((prev) => (prev === 'hi' ? 'en' : 'hi'));
  };

  const handleSaveLiveOffer = (nextOffer: string) => {
    setLiveOffer(nextOffer);
    try {
      localStorage.setItem('sanwariya_live_offer', nextOffer);
    } catch {
      // Ignore
    }
  };

  const handleUpdateAdminProduct = (
    productId: string,
    patch: { title?: string; removed?: boolean }
  ) => {
    setAdminProducts((prev) => {
      const next: AdminProductsState = {
        ...prev,
        [productId]: {
          ...prev[productId],
          ...patch,
        },
      };
      writeStorage('sanwariya_products_admin', next);
      return next;
    });
  };

  const handleAddCustomer = (entry: Omit<CustomerEntry, 'id'>) => {
    const newCustomer: CustomerEntry = {
      ...entry,
      id: `cust-${Date.now()}`,
    };
    setCustomers((prev) => {
      const next = [newCustomer, ...prev];
      writeStorage('sanwariya_customers', next);
      return next;
    });
  };

  const handleRecordPayment = (customerId: string, amount: number) => {
    setCustomers((prev) => {
      const next = prev.map((c) => {
        if (c.id !== customerId) return c;
        const updatedReceived = Math.min(c.total, c.received + amount);
        return { ...c, received: updatedReceived };
      });
      writeStorage('sanwariya_customers', next);
      return next;
    });
  };

  const handleDeleteCustomer = (customerId: string) => {
    setCustomers((prev) => {
      const next = prev.filter((c) => c.id !== customerId);
      writeStorage('sanwariya_customers', next);
      return next;
    });
  };

  const handleCreateBooking = (
    entry: Omit<BusBooking, 'id' | 'createdAt'>
  ): BusBooking => {
    const newBooking: BusBooking = {
      ...entry,
      id: `booking-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setBookings((prev) => {
      const next = [newBooking, ...prev];
      writeStorage('sanwariya_bus_bookings', next);
      return next;
    });
    return newBooking;
  };

  const handleUpdateBookingPrice = (bookingId: string, ticketPrice: number) => {
    setBookings((prev) => {
      const next = prev.map((b) =>
        b.id === bookingId ? { ...b, ticketPrice } : b
      );
      writeStorage('sanwariya_bus_bookings', next);
      return next;
    });
  };

  const handleMarkBookingPriceSent = (
    bookingId: string,
    ticketPrice: number
  ) => {
    const sentAt = new Date().toISOString();
    setBookings((prev) => {
      const next = prev.map((b) =>
        b.id === bookingId ? { ...b, ticketPrice, priceSentAt: sentAt } : b
      );
      writeStorage('sanwariya_bus_bookings', next);
      return next;
    });
  };

  const handleDeleteBooking = (bookingId: string) => {
    setBookings((prev) => {
      const next = prev.filter((b) => b.id !== bookingId);
      writeStorage('sanwariya_bus_bookings', next);
      return next;
    });
  };

  const handleAddPhoto = (photo: Omit<GalleryPhoto, 'id'>) => {
    const newPhoto: GalleryPhoto = {
      ...photo,
      id: `photo-${Date.now()}`,
    };
    setGalleryPhotos((prev) => {
      const next = [newPhoto, ...prev];
      writeStorage('sanwariya_gallery_photos', next);
      return next;
    });
  };

  const handleRemovePhoto = (photoId: string) => {
    setGalleryPhotos((prev) => {
      const next = prev.filter((p) => p.id !== photoId);
      writeStorage('sanwariya_gallery_photos', next);
      return next;
    });
    setToastMsg(lang === 'hi' ? 'फोटो हटाया गया' : 'Photo removed');
  };

  const handleSaveBankDetails = (details: BankDetails) => {
    setBankDetails(details);
    writeStorage('sanwariya_bank_details', details);
  };

  const handleLoginSuccess = (remember: boolean) => {
    setIsOwnerLoggedIn(true);
    if (remember) {
      writeStorage('sanwariya_owner_session', true);
    }
    setView('owner-dashboard');
    window.scrollTo({ top: 0 });
  };

  const handleLogout = () => {
    setIsOwnerLoggedIn(false);
    writeStorage('sanwariya_owner_session', false);
    setView('owner-login');
    window.scrollTo({ top: 0 });
  };

  const selectedProduct =
    INITIAL_PRODUCTS.find((p) => p.id === selectedProductId) || INITIAL_PRODUCTS[0];

  return (
    <div className="min-h-screen bg-light-background text-light-on-background">
      {view === 'home' && (
        <HomeView
          lang={lang}
          onToggleLang={handleToggleLang}
          activeTab={homeTab}
          onChangeTab={setHomeTab}
          liveOffer={liveOffer}
          products={INITIAL_PRODUCTS}
          adminProducts={adminProducts}
          onCreateBooking={handleCreateBooking}
          onNavigate={navigateTo}
          onShowToast={setToastMsg}
        />
      )}

      {view === 'product-detail' && (
        <ProductDetailView
          lang={lang}
          onToggleLang={handleToggleLang}
          product={selectedProduct}
          adminProducts={adminProducts}
          onBack={() => navigateTo('home')}
        />
      )}

      {view === 'bus-timetable' && (
        <BusTimetableView
          lang={lang}
          onToggleLang={handleToggleLang}
          onBack={() => navigateTo('home')}
          onCreateBooking={handleCreateBooking}
          onShowToast={setToastMsg}
        />
      )}

      {view === 'owner-login' && (
        <OwnerLoginView
          lang={lang}
          onToggleLang={handleToggleLang}
          onBackHome={() => navigateTo('home')}
          onLoginSuccess={handleLoginSuccess}
        />
      )}

      {view === 'owner-dashboard' && (
        <OwnerDashboardView
          lang={lang}
          onToggleLang={handleToggleLang}
          onNavigate={navigateTo}
          onLogout={handleLogout}
          liveOffer={liveOffer}
          onSaveLiveOffer={handleSaveLiveOffer}
          products={INITIAL_PRODUCTS}
          adminProducts={adminProducts}
          onUpdateAdminProduct={handleUpdateAdminProduct}
          customers={customers}
          onAddCustomer={handleAddCustomer}
          onRecordPayment={handleRecordPayment}
          onDeleteCustomer={handleDeleteCustomer}
          bookings={bookings}
          onUpdateBookingPrice={handleUpdateBookingPrice}
          onMarkBookingPriceSent={handleMarkBookingPriceSent}
          onDeleteBooking={handleDeleteBooking}
          bankDetails={bankDetails}
          onSaveBankDetails={handleSaveBankDetails}
          onShowToast={setToastMsg}
        />
      )}

      {view === 'photo-gallery' && (
        <PhotoGalleryView
          lang={lang}
          onToggleLang={handleToggleLang}
          onBack={() =>
            navigateTo(
              previousView === 'owner-dashboard' ? 'owner-dashboard' : 'home'
            )
          }
          photos={galleryPhotos}
          onAddPhoto={handleAddPhoto}
          onRemovePhoto={handleRemovePhoto}
          onShowToast={setToastMsg}
        />
      )}

      {/* Non-intrusive Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 max-w-[90vw] text-center px-4 py-2 rounded-full bg-light-on-surface text-white text-xs font-semibold shadow-lg pointer-events-none"
        >
          {toastMsg}
        </div>
      )}

      <OfflineIndicator lang={lang} />
    </div>
  );
}
