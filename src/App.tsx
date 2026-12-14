import { useEffect, useState } from 'react';
import {
  User,
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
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
  ADMIN_EMAIL,
  OperationType,
  auth,
  checkIsAdminUser,
  db,
  googleProvider,
  handleFirestoreError,
} from './firebase';
import {
  AdminProductsState,
  AppView,
  BankDetails,
  BusBooking,
  CustomerEntry,
  GalleryPhoto,
  HomeTab,
  Language,
  PhotoCategory,
  SeatType,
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

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (value as { toDate: () => Date }).toDate === 'function'
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof value === 'string' && value.length > 0) {
    return value;
  }
  return new Date().toISOString();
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

  // Firebase Google Auth state
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isFirebaseAdmin, setIsFirebaseAdmin] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [googleAuthError, setGoogleAuthError] = useState<string | null>(null);

  // Synced business state (persisted in localStorage + Firestore when connected)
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

  const [catalogPhotos, setCatalogPhotos] = useState<Record<string, string>>(() =>
    readStorage<Record<string, string>>('sanwariya_catalog_photos', {})
  );

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Monitor Firebase Auth state and handle mobile redirect result
  useEffect(() => {
    let mounted = true;
    const finishAdminCheck = async (user: User, fromSignInAction: boolean) => {
      const adminOk = await checkIsAdminUser(user);
      if (!mounted) return;
      if (adminOk) {
        setIsFirebaseAdmin(true);
        setIsOwnerLoggedIn(true);
        writeStorage('sanwariya_owner_session', true);
        setGoogleAuthError(null);
        if (fromSignInAction) {
          setView('owner-dashboard');
          window.scrollTo({ top: 0 });
          setToastMsg(
            lang === 'hi'
              ? 'Google अकाउंट से सफलतापूर्वक जुड़ गया'
              : 'Connected with Google Account'
          );
        }
      } else {
        setIsFirebaseAdmin(false);
        if (fromSignInAction) {
          const msg =
            lang === 'hi'
              ? `यह Google अकाउंट (${user.email}) Admin के रूप में अधिकृत नहीं है। कृपया ${ADMIN_EMAIL} से लॉगिन करें या मोबाइल नंबर से लॉगिन करें।`
              : `Google account (${user.email}) is not authorized as Admin. Please sign in with ${ADMIN_EMAIL} or use Mobile Login.`;
          setGoogleAuthError(msg);
          setToastMsg(msg);
        }
      }
    };

    getRedirectResult(auth)
      .then(async (cred) => {
        if (!mounted || !cred?.user) return;
        setFirebaseUser(cred.user);
        await finishAdminCheck(cred.user, true);
      })
      .catch(() => {
        // Ignore stale redirect errors; normal auth listener continues
      });

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!mounted) return;
      setFirebaseUser(user);
      if (user) {
        await finishAdminCheck(user, false);
      } else {
        setIsFirebaseAdmin(false);
      }
      if (mounted) {
        setAuthReady(true);
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  // Load public storefront config, product overrides, and gallery photos once on boot
  useEffect(() => {
    let active = true;
    async function loadPublicCatalog() {
      try {
        const storefrontSnap = await getDoc(doc(db, 'settings', 'storefront'));
        if (active && storefrontSnap.exists()) {
          const data = storefrontSnap.data();
          if (typeof data.liveOffer === 'string' && data.liveOffer.trim()) {
            setLiveOffer(data.liveOffer);
            try {
              localStorage.setItem('sanwariya_live_offer', data.liveOffer);
            } catch {
              // Ignore
            }
          }
        }
      } catch {
        // Offline or not yet created in Firestore; keep local value
      }

      try {
        const overridesSnap = await getDocs(
          query(collection(db, 'productOverrides'), limit(50))
        );
        if (active && !overridesSnap.empty) {
          const nextOverrides: AdminProductsState = {};
          overridesSnap.forEach((docSnap) => {
            const data = docSnap.data();
            nextOverrides[docSnap.id] = {
              title: typeof data.title === 'string' ? data.title : undefined,
              removed: Boolean(data.removed),
            };
          });
          setAdminProducts(nextOverrides);
          writeStorage('sanwariya_products_admin', nextOverrides);
        }
      } catch {
        // Keep local fallback if offline
      }

      try {
        const gallerySnap = await getDocs(
          query(
            collection(db, 'galleryPhotos'),
            orderBy('createdAt', 'desc'),
            limit(50)
          )
        );
        if (active && !gallerySnap.empty) {
          const remotePhotos: GalleryPhoto[] = gallerySnap.docs.map((docSnap) => {
            const data = docSnap.data();
            return {
              id: docSnap.id,
              caption: String(data.caption || ''),
              category: (data.category as PhotoCategory) || 'showroom',
              imageUrl: String(data.imageUrl || ''),
              shareText: String(data.shareText || ''),
              isCustom: Boolean(data.isCustom),
            };
          });
          const merged = [...remotePhotos, ...INITIAL_GALLERY_PHOTOS];
          const deduped = Array.from(
            new Map(merged.map((p) => [p.id, p])).values()
          );
          setGalleryPhotos(deduped);
          writeStorage('sanwariya_gallery_photos', deduped);
        }
      } catch {
        // Keep local fallback if offline
      }
    }

    void loadPublicCatalog();
    return () => {
      active = false;
    };
  }, []);

  // Admin-only live Firestore sync for busBookings, customers, and bankDetails
  useEffect(() => {
    if (!authReady || !isFirebaseAdmin) return;

    const bookingsQuery = query(
      collection(db, 'busBookings'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const unsubBookings = onSnapshot(
      bookingsQuery,
      (snapshot) => {
        const remoteBookings: BusBooking[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            route: String(data.route || ''),
            travelDate: String(data.travelDate || ''),
            seats: Number(data.seats || 1),
            seatType: (data.seatType as SeatType) || 'lower',
            passengerName: String(data.passengerName || ''),
            phone: String(data.phone || ''),
            age: String(data.age || ''),
            ticketPrice: Number(data.ticketPrice || 0),
            priceSentAt:
              typeof data.priceSentAt === 'string' ? data.priceSentAt : undefined,
            createdAt: timestampToIso(data.createdAt),
          };
        });
        setBookings(remoteBookings);
        writeStorage('sanwariya_bus_bookings', remoteBookings);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'busBookings');
      }
    );

    const customersQuery = query(
      collection(db, 'customers'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const unsubCustomers = onSnapshot(
      customersQuery,
      (snapshot) => {
        const remoteCustomers: CustomerEntry[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            name: String(data.name || ''),
            phone: String(data.phone || ''),
            age: typeof data.age === 'string' ? data.age : undefined,
            seatType:
              typeof data.seatType === 'string'
                ? (data.seatType as SeatType)
                : undefined,
            item: String(data.item || ''),
            total: Number(data.total || 0),
            received: Number(data.received || 0),
            createdAt: timestampToIso(data.createdAt),
          };
        });
        setCustomers(remoteCustomers);
        writeStorage('sanwariya_customers', remoteCustomers);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'customers');
      }
    );

    getDoc(doc(db, 'settings', 'bankDetails'))
      .then((snap) => {
        if (snap.exists()) {
          const data = snap.data();
          const loadedBank: BankDetails = {
            accountName: String(data.accountName || INITIAL_BANK_DETAILS.accountName),
            bankName: String(data.bankName || INITIAL_BANK_DETAILS.bankName),
            accountNo: String(data.accountNo || INITIAL_BANK_DETAILS.accountNo),
            ifsc: String(data.ifsc || INITIAL_BANK_DETAILS.ifsc),
            upiId: String(data.upiId || INITIAL_BANK_DETAILS.upiId),
            qrImageUrl: String(data.qrImageUrl || INITIAL_BANK_DETAILS.qrImageUrl),
          };
          setBankDetails(loadedBank);
          writeStorage('sanwariya_bank_details', loadedBank);
        }
      })
      .catch((error) => {
        handleFirestoreError(error, OperationType.GET, 'settings/bankDetails');
      });

    return () => {
      unsubBookings();
      unsubCustomers();
    };
  }, [authReady, isFirebaseAdmin]);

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

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    setGoogleAuthError(null);
    const isInIframe = window.self !== window.top;
    const isStandalonePwa =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone ===
        true;

    try {
      // Standalone mobile PWAs block popups; use redirect directly when top-level
      if (!isInIframe && isStandalonePwa) {
        await signInWithRedirect(auth, googleProvider);
        return;
      }

      const cred = await signInWithPopup(auth, googleProvider);
      const adminOk = await checkIsAdminUser(cred.user);
      if (!adminOk) {
        setIsFirebaseAdmin(false);
        const msg =
          lang === 'hi'
            ? `यह Google अकाउंट (${cred.user.email}) Admin के रूप में अधिकृत नहीं है। कृपया ${ADMIN_EMAIL} से लॉगिन करें या नीचे मोबाइल नंबर से लॉगिन करें।`
            : `Google account (${cred.user.email}) is not authorized as Admin. Please sign in with ${ADMIN_EMAIL} or use Mobile Login below.`;
        setGoogleAuthError(msg);
        setToastMsg(msg);
        return;
      }
      setIsFirebaseAdmin(true);
      setIsOwnerLoggedIn(true);
      writeStorage('sanwariya_owner_session', true);
      setView('owner-dashboard');
      window.scrollTo({ top: 0 });
      setToastMsg(
        lang === 'hi'
          ? 'Google अकाउंट से सफलतापूर्वक जुड़ गया'
          : 'Connected with Google Account'
      );
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code: unknown }).code)
          : '';

      // On mobile browsers (outside iframe), fall back to redirect if popup is blocked or unsupported
      if (
        !isInIframe &&
        (code === 'auth/popup-blocked' ||
          code === 'auth/operation-not-supported-in-this-environment' ||
          code === 'auth/cancelled-popup-request')
      ) {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch {
          // Fall through to user-facing message
        }
      }

      if (
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request'
      ) {
        return;
      }

      const msg =
        lang === 'hi'
          ? 'Google लॉगिन पूरा नहीं हो सका। कृपया मोबाइल ब्राउज़र (Chrome) में खोलकर प्रयास करें या मोबाइल नंबर से लॉगिन करें।'
          : 'Google Sign-In could not complete. Please retry in mobile Chrome or use Mobile Login.';
      setGoogleAuthError(msg);
      setToastMsg(msg);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleGoogleSignOut = async () => {
    try {
      await signOut(auth);
      setIsFirebaseAdmin(false);
      setGoogleAuthError(null);
    } catch {
      // Ignore
    }
  };

  const handleSaveLiveOffer = (nextOffer: string) => {
    const trimmed = nextOffer.trim().slice(0, 400);
    setLiveOffer(trimmed);
    try {
      localStorage.setItem('sanwariya_live_offer', trimmed);
    } catch {
      // Ignore
    }
    if (isFirebaseAdmin && trimmed.length > 0) {
      setDoc(doc(db, 'settings', 'storefront'), {
        liveOffer: trimmed,
        updatedAt: serverTimestamp(),
      }).catch((error) => {
        handleFirestoreError(error, OperationType.WRITE, 'settings/storefront');
      });
    }
  };

  const handleUpdateAdminProduct = (
    productId: string,
    patch: { title?: string; removed?: boolean }
  ) => {
    const merged = {
      ...adminProducts[productId],
      ...patch,
    };
    const nextEntry: { title?: string; removed: boolean } = {
      title: merged.title?.slice(0, 160),
      removed: Boolean(merged.removed),
    };
    const nextAdminProducts: AdminProductsState = {
      ...adminProducts,
      [productId]: nextEntry,
    };
    setAdminProducts(nextAdminProducts);
    writeStorage('sanwariya_products_admin', nextAdminProducts);

    if (isFirebaseAdmin) {
      const payload: Record<string, unknown> = {
        removed: nextEntry.removed,
        updatedAt: serverTimestamp(),
      };
      if (nextEntry.title !== undefined) {
        payload.title = nextEntry.title;
      }
      setDoc(doc(db, 'productOverrides', productId), payload).catch((error) => {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `productOverrides/${productId}`
        );
      });
    }
  };

  const handleAddCustomer = (entry: Omit<CustomerEntry, 'id'>) => {
    const id = `cust-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newCustomer: CustomerEntry = {
      ...entry,
      id,
      createdAt: entry.createdAt || new Date().toISOString(),
    };
    setCustomers((prev) => {
      const next = [newCustomer, ...prev];
      writeStorage('sanwariya_customers', next);
      return next;
    });

    if (isFirebaseAdmin) {
      const payload: Record<string, unknown> = {
        name: newCustomer.name.slice(0, 120),
        phone: newCustomer.phone.slice(0, 24),
        item: newCustomer.item.slice(0, 160),
        total: Math.max(0, newCustomer.total),
        received: Math.max(0, newCustomer.received),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (newCustomer.age) {
        payload.age = newCustomer.age.slice(0, 6);
      }
      if (newCustomer.seatType) {
        payload.seatType = newCustomer.seatType;
      }
      setDoc(doc(db, 'customers', id), payload).catch((error) => {
        handleFirestoreError(error, OperationType.CREATE, `customers/${id}`);
      });
    }
  };

  const handleRecordPayment = (customerId: string, amount: number) => {
    const target = customers.find((c) => c.id === customerId);
    if (!target) return;
    const nextReceivedValue = Math.max(
      0,
      Math.min(target.total, target.received + amount)
    );
    const nextCustomers = customers.map((c) =>
      c.id === customerId ? { ...c, received: nextReceivedValue } : c
    );
    setCustomers(nextCustomers);
    writeStorage('sanwariya_customers', nextCustomers);

    if (isFirebaseAdmin) {
      updateDoc(doc(db, 'customers', customerId), {
        received: nextReceivedValue,
        updatedAt: serverTimestamp(),
      }).catch((error) => {
        handleFirestoreError(
          error,
          OperationType.UPDATE,
          `customers/${customerId}`
        );
      });
    }
  };

  const handleDeleteCustomer = (customerId: string) => {
    setCustomers((prev) => {
      const next = prev.filter((c) => c.id !== customerId);
      writeStorage('sanwariya_customers', next);
      return next;
    });

    if (isFirebaseAdmin) {
      deleteDoc(doc(db, 'customers', customerId)).catch((error) => {
        handleFirestoreError(
          error,
          OperationType.DELETE,
          `customers/${customerId}`
        );
      });
    }
  };

  const handleCreateBooking = (
    entry: Omit<BusBooking, 'id' | 'createdAt'>
  ): BusBooking => {
    const id = `booking-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newBooking: BusBooking = {
      ...entry,
      id,
      createdAt: new Date().toISOString(),
    };
    setBookings((prev) => {
      const next = [newBooking, ...prev];
      writeStorage('sanwariya_bus_bookings', next);
      return next;
    });

    // Save to Firestore so Admin connected via Google Account receives bookings across devices
    const payload = {
      route: entry.route.trim().slice(0, 120),
      travelDate: entry.travelDate.slice(0, 10),
      seats: Math.min(20, Math.max(1, Number(entry.seats) || 1)),
      seatType: entry.seatType,
      passengerName: entry.passengerName.trim().slice(0, 120),
      phone: entry.phone.trim().slice(0, 24),
      age: entry.age.trim().slice(0, 6),
      ticketPrice: Math.max(0, Number(entry.ticketPrice) || 0),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    setDoc(doc(db, 'busBookings', id), payload).catch((error) => {
      if (
        error instanceof Error &&
        (error.message.includes('permission-denied') ||
          error.message.includes('Missing or insufficient permissions'))
      ) {
        handleFirestoreError(error, OperationType.CREATE, `busBookings/${id}`);
      }
    });

    return newBooking;
  };

  const handleUpdateBookingPrice = (bookingId: string, ticketPrice: number) => {
    const cleanPrice = Math.max(0, ticketPrice);
    setBookings((prev) => {
      const next = prev.map((b) =>
        b.id === bookingId ? { ...b, ticketPrice: cleanPrice } : b
      );
      writeStorage('sanwariya_bus_bookings', next);
      return next;
    });

    if (isFirebaseAdmin) {
      updateDoc(doc(db, 'busBookings', bookingId), {
        ticketPrice: cleanPrice,
        updatedAt: serverTimestamp(),
      }).catch((error) => {
        handleFirestoreError(
          error,
          OperationType.UPDATE,
          `busBookings/${bookingId}`
        );
      });
    }
  };

  const handleMarkBookingPriceSent = (
    bookingId: string,
    ticketPrice: number
  ) => {
    const cleanPrice = Math.max(0, ticketPrice);
    const sentAt = new Date().toISOString();
    setBookings((prev) => {
      const next = prev.map((b) =>
        b.id === bookingId
          ? { ...b, ticketPrice: cleanPrice, priceSentAt: sentAt }
          : b
      );
      writeStorage('sanwariya_bus_bookings', next);
      return next;
    });

    if (isFirebaseAdmin) {
      updateDoc(doc(db, 'busBookings', bookingId), {
        ticketPrice: cleanPrice,
        priceSentAt: sentAt,
        updatedAt: serverTimestamp(),
      }).catch((error) => {
        handleFirestoreError(
          error,
          OperationType.UPDATE,
          `busBookings/${bookingId}`
        );
      });
    }
  };

  const handleDeleteBooking = (bookingId: string) => {
    setBookings((prev) => {
      const next = prev.filter((b) => b.id !== bookingId);
      writeStorage('sanwariya_bus_bookings', next);
      return next;
    });

    if (isFirebaseAdmin) {
      deleteDoc(doc(db, 'busBookings', bookingId)).catch((error) => {
        handleFirestoreError(
          error,
          OperationType.DELETE,
          `busBookings/${bookingId}`
        );
      });
    }
  };

  const handleAddPhoto = (photo: Omit<GalleryPhoto, 'id'>) => {
    const id = `photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newPhoto: GalleryPhoto = {
      ...photo,
      id,
    };
    setGalleryPhotos((prev) => {
      const next = [newPhoto, ...prev];
      writeStorage('sanwariya_gallery_photos', next);
      return next;
    });

    if (isFirebaseAdmin) {
      setDoc(doc(db, 'galleryPhotos', id), {
        caption: photo.caption.slice(0, 160),
        category: photo.category,
        imageUrl: photo.imageUrl.slice(0, 350000),
        shareText: photo.shareText.slice(0, 400),
        isCustom: true,
        createdAt: serverTimestamp(),
      }).catch((error) => {
        handleFirestoreError(error, OperationType.CREATE, `galleryPhotos/${id}`);
      });
    }
  };

  const handleRemovePhoto = (photoId: string) => {
    setGalleryPhotos((prev) => {
      const next = prev.filter((p) => p.id !== photoId);
      writeStorage('sanwariya_gallery_photos', next);
      return next;
    });
    if (isFirebaseAdmin) {
      deleteDoc(doc(db, 'galleryPhotos', photoId)).catch((error) => {
        handleFirestoreError(
          error,
          OperationType.DELETE,
          `galleryPhotos/${photoId}`
        );
      });
    }
    setToastMsg(lang === 'hi' ? 'फोटो हटाया गया' : 'Photo removed');
  };

  const handleSaveBankDetails = (details: BankDetails) => {
    setBankDetails(details);
    writeStorage('sanwariya_bank_details', details);
    if (isFirebaseAdmin) {
      setDoc(doc(db, 'settings', 'bankDetails'), {
        accountName: details.accountName.slice(0, 120),
        bankName: details.bankName.slice(0, 120),
        accountNo: details.accountNo.slice(0, 40),
        ifsc: details.ifsc.slice(0, 20),
        upiId: details.upiId.slice(0, 100),
        qrImageUrl: details.qrImageUrl.slice(0, 350000),
        updatedAt: serverTimestamp(),
      }).catch((error) => {
        handleFirestoreError(error, OperationType.WRITE, 'settings/bankDetails');
      });
    }
  };

  const handleUpdateCatalogPhoto = (itemId: string, imageUrl: string) => {
    const next = {
      ...catalogPhotos,
      [itemId]: imageUrl,
    };
    setCatalogPhotos(next);
    writeStorage('sanwariya_catalog_photos', next);
    setToastMsg(
      lang === 'hi' ? 'कैटलॉग फोटो अपडेट हो गया' : 'Catalog photo updated'
    );
  };

  const handleRemoveCatalogPhoto = (itemId: string) => {
    const next = { ...catalogPhotos };
    delete next[itemId];
    setCatalogPhotos(next);
    writeStorage('sanwariya_catalog_photos', next);
    setToastMsg(
      lang === 'hi' ? 'कैटलॉग फोटो हटाया गया' : 'Catalog photo removed'
    );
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
    setIsFirebaseAdmin(false);
    writeStorage('sanwariya_owner_session', false);
    signOut(auth).catch(() => {});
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
          catalogPhotos={catalogPhotos}
          isOwnerLoggedIn={isOwnerLoggedIn}
          onUpdateCatalogPhoto={handleUpdateCatalogPhoto}
          onRemoveCatalogPhoto={handleRemoveCatalogPhoto}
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
          onGoogleSignIn={handleGoogleSignIn}
          onGoogleSignOut={handleGoogleSignOut}
          googleUser={firebaseUser}
          isFirebaseAdmin={isFirebaseAdmin}
          isGoogleLoading={isGoogleLoading}
          googleAuthError={googleAuthError}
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
          googleUser={firebaseUser}
          isFirebaseAdmin={isFirebaseAdmin}
          isGoogleLoading={isGoogleLoading}
          googleAuthError={googleAuthError}
          onConnectGoogle={handleGoogleSignIn}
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
