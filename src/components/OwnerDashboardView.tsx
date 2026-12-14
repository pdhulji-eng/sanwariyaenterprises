import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  SEAT_TYPE_OPTIONS,
  buildWhatsAppLink,
  formatINR,
  getSeatTypeLabel,
  getTodayLocalDate,
  triggerExternalLink,
} from '../data/initialData';
import {
  AdminProductsState,
  AppView,
  BankDetails,
  BusBooking,
  CustomerEntry,
  Language,
  ProductItem,
  SeatType,
} from '../types';
import { ResilientImage } from './ResilientImage';

interface ContactSelectResult {
  name?: string[];
  tel?: string[];
}

interface ContactsManagerLike {
  select: (
    properties: Array<'name' | 'tel'>,
    options?: { multiple?: boolean }
  ) => Promise<ContactSelectResult[]>;
}

interface NavigatorWithContacts extends Navigator {
  contacts?: ContactsManagerLike;
}

function normalizePickedPhone(rawTel: string): string {
  const digits = rawTel.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits || rawTel.trim();
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function toLocalDateKey(iso?: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

interface OwnerDashboardViewProps {
  lang: Language;
  onToggleLang: () => void;
  onNavigate: (view: AppView) => void;
  onLogout: () => void;
  liveOffer: string;
  onSaveLiveOffer: (nextOffer: string) => void;
  products: ProductItem[];
  adminProducts: AdminProductsState;
  onUpdateAdminProduct: (
    productId: string,
    patch: { title?: string; removed?: boolean }
  ) => void;
  customers: CustomerEntry[];
  onAddCustomer: (entry: Omit<CustomerEntry, 'id'>) => void;
  onRecordPayment: (customerId: string, amount: number) => void;
  onDeleteCustomer: (customerId: string) => void;
  bookings: BusBooking[];
  onUpdateBookingPrice: (bookingId: string, ticketPrice: number) => void;
  onMarkBookingPriceSent: (bookingId: string, ticketPrice: number) => void;
  onDeleteBooking: (bookingId: string) => void;
  bankDetails: BankDetails;
  onSaveBankDetails: (details: BankDetails) => void;
  onShowToast: (msg: string) => void;
  googleUser: User | null;
  isFirebaseAdmin: boolean;
  isGoogleLoading: boolean;
  googleAuthError?: string | null;
  onConnectGoogle: () => Promise<void>;
}

export function OwnerDashboardView({
  lang,
  onToggleLang,
  onNavigate,
  onLogout,
  liveOffer,
  onSaveLiveOffer,
  products,
  adminProducts,
  onUpdateAdminProduct,
  customers,
  onAddCustomer,
  onRecordPayment,
  onDeleteCustomer,
  bookings,
  onUpdateBookingPrice,
  onMarkBookingPriceSent,
  onDeleteBooking,
  bankDetails,
  onSaveBankDetails,
  onShowToast,
  googleUser,
  isFirebaseAdmin,
  isGoogleLoading,
  googleAuthError,
  onConnectGoogle,
}: OwnerDashboardViewProps) {
  // Live Offer Editor
  const [offerDraft, setOfferDraft] = useState(liveOffer);
  const [offerSaved, setOfferSaved] = useState(false);

  // Inline Product Title Editing
  const [editingProdId, setEditingProdId] = useState<string | null>(null);
  const [editingProdTitle, setEditingProdTitle] = useState('');

  // Add Customer Form
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custAge, setCustAge] = useState('');
  const [custSeatType, setCustSeatType] = useState<SeatType | ''>('');
  const [custItem, setCustItem] = useState('');
  const [custTotal, setCustTotal] = useState('');
  const [custReceived, setCustReceived] = useState('');
  const [contactPickerMsg, setContactPickerMsg] = useState<string | null>(null);

  // Editable ticket price drafts per booking ID
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});

  // Inline Receive Payment state
  const [payingCustomerId, setPayingCustomerId] = useState<string | null>(null);
  const [payAmountInput, setPayAmountInput] = useState('');

  // Bank Details Edit Mode
  const [isEditingBank, setIsEditingBank] = useState(false);
  const [bankDraft, setBankDraft] = useState<BankDetails>(bankDetails);

  // Daily / Monthly / Annual Report Tabs & Bus Booking Filter
  const todayDate = getTodayLocalDate();
  const [reportTab, setReportTab] = useState<'daily' | 'monthly' | 'annual'>('daily');
  const [reportDate, setReportDate] = useState(() => getTodayLocalDate());
  const [bookingFilter, setBookingFilter] = useState<'all' | 'daily'>('all');

  // Dynamic Summary Totals from live customer and booking records
  const totalReceivedSum = customers.reduce((sum, c) => sum + c.received, 0);
  const totalPendingSum = customers.reduce(
    (sum, c) => sum + Math.max(0, c.total - c.received),
    0
  );

  const visibleBookings =
    bookingFilter === 'daily'
      ? bookings.filter(
          (b) =>
            b.travelDate === todayDate ||
            toLocalDateKey(b.createdAt) === todayDate
        )
      : bookings;

  const monthPrefix = reportDate.slice(0, 7);
  const yearPrefix = reportDate.slice(0, 4);

  const reportCustomers = customers.filter((c) => {
    const key = toLocalDateKey(c.createdAt);
    if (reportTab === 'daily') return key === reportDate;
    if (reportTab === 'monthly') return !key || key.startsWith(monthPrefix);
    return !key || key.startsWith(yearPrefix);
  });

  const reportBookings = bookings.filter((b) => {
    const createdKey = toLocalDateKey(b.createdAt);
    if (reportTab === 'daily') {
      return b.travelDate === reportDate || createdKey === reportDate;
    }
    if (reportTab === 'monthly') {
      return (
        b.travelDate.startsWith(monthPrefix) ||
        createdKey.startsWith(monthPrefix)
      );
    }
    return (
      b.travelDate.startsWith(yearPrefix) || createdKey.startsWith(yearPrefix)
    );
  });

  const summaryChakkiSales = reportCustomers.filter(
    (c) =>
      !c.seatType &&
      !c.item.toLowerCase().includes('bus') &&
      !c.item.includes('→')
  ).length;
  const summaryBusSeats = reportBookings.reduce((sum, b) => sum + b.seats, 0);
  const summaryCollection = reportCustomers.reduce(
    (sum, c) => sum + c.received,
    0
  );
  const summaryPending = reportCustomers.reduce(
    (sum, c) => sum + Math.max(0, c.total - c.received),
    0
  );

  const parsedTotal = parseInt(custTotal || '0', 10) || 0;
  const parsedReceived = parseInt(custReceived || '0', 10) || 0;
  const calcPending = Math.max(0, parsedTotal - parsedReceived);

  const handleShareApp = async () => {
    const shareText =
      'साँवरिया ग्रुप (Sanwariya Enterprises & Travels, Sagwara) - आटा चक्की, इलेक्ट्रॉनिक्स व स्लीपर बस बुकिंग के लिए हमारा ऐप देखें:';
    const currentUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Sanwariya Group App',
          text: shareText,
          url: currentUrl,
        });
        return;
      } catch {
        // Fallback below
      }
    }
    triggerExternalLink(`https://wa.me/?text=${encodeURIComponent(`${shareText} ${currentUrl}`)}`);
    onShowToast(lang === 'hi' ? 'WhatsApp पर शेयर खुल रहा है' : 'Opening WhatsApp share');
  };

  const handleOfferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerDraft.trim()) return;
    onSaveLiveOffer(offerDraft.trim());
    setOfferSaved(true);
    window.setTimeout(() => setOfferSaved(false), 3000);
    onShowToast(
      lang === 'hi' ? 'लाइव ऑफर अपडेट हो गया' : 'Live offer notice updated'
    );
  };

  const handleStartEditProd = (product: ProductItem) => {
    const currentTitle =
      adminProducts[product.id]?.title || product.titleHi;
    setEditingProdId(product.id);
    setEditingProdTitle(currentTitle);
  };

  const handleSaveProdTitle = (productId: string) => {
    if (editingProdTitle.trim()) {
      onUpdateAdminProduct(productId, {
        title: editingProdTitle.trim(),
        removed: false,
      });
      onShowToast(lang === 'hi' ? 'प्रोडक्ट नाम अपडेट हुआ' : 'Product title updated');
    }
    setEditingProdId(null);
    setEditingProdTitle('');
  };

  const handlePickContact = async () => {
    const unsupportedMsg =
      'Aapke browser me contact picker supported nahi hai, manually number likhe';
    const nav = navigator as NavigatorWithContacts;
    const isSupported =
      'contacts' in navigator &&
      Boolean(nav.contacts && typeof nav.contacts.select === 'function');

    if (!isSupported || !nav.contacts) {
      setContactPickerMsg(unsupportedMsg);
      onShowToast(unsupportedMsg);
      return;
    }

    try {
      setContactPickerMsg(null);
      const contacts = await nav.contacts.select(['name', 'tel']);
      if (!contacts || contacts.length === 0) {
        return;
      }

      const selected = contacts[0];
      const pickedName = selected.name?.find((n) => n.trim().length > 0)?.trim() || '';
      const rawTel = selected.tel?.find((t) => t.trim().length > 0)?.trim() || '';
      const pickedPhone = rawTel ? normalizePickedPhone(rawTel) : '';

      if (pickedName) {
        setCustName(pickedName);
      }
      if (pickedPhone) {
        setCustPhone(pickedPhone);
      }

      if (pickedName || pickedPhone) {
        onShowToast(
          lang === 'hi'
            ? 'कॉन्टैक्ट से नाम व नंबर भरा गया'
            : 'Contact details auto-filled'
        );
      }
    } catch (error) {
      const errName = error instanceof DOMException ? error.name : '';
      if (errName === 'AbortError') {
        return;
      }
      setContactPickerMsg(unsupportedMsg);
      onShowToast(unsupportedMsg);
    }
  };

  const handleAddCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName.trim()) return;
    onAddCustomer({
      name: custName.trim(),
      phone: custPhone.trim(),
      age: custAge.trim() || undefined,
      seatType: custSeatType || undefined,
      item: custItem.trim() || 'General Khata',
      total: parsedTotal,
      received: parsedReceived,
    });
    setCustName('');
    setCustPhone('');
    setCustAge('');
    setCustSeatType('');
    setCustItem('');
    setCustTotal('');
    setCustReceived('');
    setContactPickerMsg(null);
    onShowToast(lang === 'hi' ? 'ग्राहक खाता सेव हुआ' : 'Customer ledger entry saved');
  };

  const getDraftPrice = (booking: BusBooking): number => {
    const raw = priceDrafts[booking.id];
    if (raw === undefined) return booking.ticketPrice;
    const parsed = parseInt(raw || '0', 10);
    return Number.isNaN(parsed) ? 0 : Math.max(0, parsed);
  };

  const handleSaveBookingPrice = (booking: BusBooking) => {
    const nextPrice = getDraftPrice(booking);
    onUpdateBookingPrice(booking.id, nextPrice);
    onShowToast(
      lang === 'hi'
        ? `टिकट किराया ${formatINR(nextPrice)} सेव हुआ`
        : `Ticket price updated to ${formatINR(nextPrice)}`
    );
  };

  const handleSendBookingPrice = (booking: BusBooking) => {
    const finalPrice = getDraftPrice(booking);
    onMarkBookingPriceSent(booking.id, finalPrice);
    const seatLabel = getSeatTypeLabel(booking.seatType);
    const msg =
      `नमस्ते ${booking.passengerName}, साँवरिया / आशापुरा ट्रैवल्स में आपकी बस सीट बुकिंग विवरण:\n` +
      `Route: ${booking.route}\n` +
      `Date: ${booking.travelDate}\n` +
      `Seats: ${booking.seats} (${seatLabel})\n` +
      `Age: ${booking.age} yrs\n` +
      `Ticket Price: ${formatINR(finalPrice)}\n` +
      `UPI ID: ${bankDetails.upiId}\n` +
      `संपर्क: सागवाड़ा / नयागांव`;
    triggerExternalLink(buildWhatsAppLink(booking.phone, msg));
    onShowToast(
      lang === 'hi'
        ? `${booking.passengerName} को टिकट किराया भेजा जा रहा है`
        : `Sending ticket price to ${booking.passengerName}`
    );
  };

  const handleConfirmPayment = (customerId: string) => {
    const amt = parseInt(payAmountInput || '0', 10);
    if (amt > 0) {
      onRecordPayment(customerId, amt);
      onShowToast(lang === 'hi' ? 'पेमेंट अपडेट हो गया' : 'Payment recorded');
    }
    setPayingCustomerId(null);
    setPayAmountInput('');
  };

  const handleBankQrUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result;
      if (typeof result === 'string') {
        setBankDraft((prev) => ({ ...prev, qrImageUrl: result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveBank = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveBankDetails(bankDraft);
    setIsEditingBank(false);
    onShowToast(lang === 'hi' ? 'बैंक व UPI विवरण सेव हुए' : 'Bank & UPI details saved');
  };

  const handleCopyUpi = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(bankDetails.upiId).catch(() => {});
    }
    onShowToast(`UPI ID copied: ${bankDetails.upiId}`);
  };

  const handleShareBankQr = () => {
    const msg =
      `साँवरिया ग्रुप (Sanwariya Group) पेमेंट विवरण:\n` +
      `Account: ${bankDetails.accountName}\n` +
      `Bank: ${bankDetails.bankName}\n` +
      `A/C No: ${bankDetails.accountNo}\n` +
      `IFSC: ${bankDetails.ifsc}\n` +
      `UPI ID: ${bankDetails.upiId}`;
    triggerExternalLink(`https://wa.me/?text=${encodeURIComponent(msg)}`);
  };

  const handleDownloadSummary = () => {
    const periodLabel =
      reportTab === 'daily'
        ? `Daily (${reportDate})`
        : reportTab === 'monthly'
          ? `Monthly (${monthPrefix})`
          : `Annual (${yearPrefix})`;
    const rows: Array<Array<string | number>> = [
      ['Sanwariya Enterprises & Travels - Business Report Summary'],
      ['Generated Date', todayDate],
      ['Report Period', periodLabel],
      [],
      ['Summary Metric', 'Value'],
      ['Chakki Sales', `${summaryChakkiSales} Units`],
      ['Bus Bookings', `${summaryBusSeats} Seats`],
      ['Collection / Received (INR)', summaryCollection],
      ['Total Pending (INR)', summaryPending],
      [],
      ['Customer Ledger'],
      [
        'Name',
        'Mobile',
        'Age',
        'Seat Type',
        'Item',
        'Total (INR)',
        'Received (INR)',
        'Pending (INR)',
      ],
      ...(reportCustomers.length > 0
        ? reportCustomers.map((c) => [
            c.name,
            c.phone || '-',
            c.age || '-',
            c.seatType ? getSeatTypeLabel(c.seatType) : '-',
            c.item,
            c.total,
            c.received,
            Math.max(0, c.total - c.received),
          ])
        : [['No customer records', '', '', '', '', 0, 0, 0]]),
      [],
      ['Bus Bookings'],
      [
        'Passenger Name',
        'Mobile',
        'Age',
        'Route',
        'Travel Date',
        'Seats',
        'Seat Type',
        'Ticket Price (INR)',
        'Status',
      ],
      ...(reportBookings.length > 0
        ? reportBookings.map((b) => [
            b.passengerName,
            b.phone,
            b.age || '-',
            b.route,
            b.travelDate,
            b.seats,
            getSeatTypeLabel(b.seatType),
            b.ticketPrice,
            b.priceSentAt ? 'Price Sent' : 'Pending',
          ])
        : [['No bus bookings', '', '', '', '', 0, '', 0, '']]),
    ];

    const csvContent =
      '\uFEFF' + rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sanwariya-summary-${reportTab}-${reportDate}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    onShowToast(
      lang === 'hi'
        ? 'बिजनेस रिपोर्ट (CSV) डाउनलोड हो गई'
        : 'Business summary downloaded'
    );
  };

  return (
    <div className="min-h-screen w-full bg-light-background flex flex-col pb-10">
      {/* OWNER HEADER */}
      <header className="sticky top-0 z-30 bg-crimson-red bg-gradient-to-r from-crimson-red to-light-secondary text-on-crimson-red shadow-md">
        <div className="w-full max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h1 className="font-headline text-base font-semibold text-on-crimson-red leading-tight truncate">
              {lang === 'hi' ? 'ओनर डैशबोर्ड (Owner Khata)' : 'Owner Dashboard'}
            </h1>
            <p className="font-body text-xs font-medium text-on-crimson-red/90 truncate">
              {lang === 'hi'
                ? 'साँवरिया ग्रुप • ग्राहक व पेमेंट मैनेजर'
                : 'Sanwariya Group • Customer & Payment Manager'}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleLang}
              aria-label="Toggle Hindi and English language"
              className="min-h-[36px] px-2.5 py-1 rounded-full bg-light-surface text-crimson-red shadow-sm hover:bg-crimson-container transition-colors duration-150 cursor-pointer"
            >
              <span className="font-label text-xs font-semibold text-crimson-red whitespace-nowrap">
                {lang === 'hi' ? 'हिंदी / EN' : 'EN / हिंदी'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('home')}
              aria-label="Open Customer Storefront"
              title={lang === 'hi' ? 'कस्टमर ऐप देखें' : 'View Customer App'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface/20 text-on-crimson-red hover:bg-light-surface/30 transition-colors duration-150 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                storefront
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('photo-gallery')}
              aria-label="Open Photo Gallery"
              title={lang === 'hi' ? 'फोटो गैलरी' : 'Photo Gallery'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface/20 text-on-crimson-red hover:bg-light-surface/30 transition-colors duration-150 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                photo_library
              </span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              aria-label="Logout"
              title={lang === 'hi' ? 'लॉगआउट' : 'Logout'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface/20 text-on-crimson-red hover:bg-light-surface/30 transition-colors duration-150 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                logout
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="w-full max-w-5xl mx-auto px-4 pt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT COLUMN: Google Sync Status, Summary, Share, Live Offer, Admin Products, Add Customer */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          {isFirebaseAdmin && googleUser ? (
            <div className="w-full bg-whatsapp-container text-on-whatsapp-container rounded-[16px] px-3.5 py-2.5 flex items-center justify-between gap-2 shadow-sm">
              <div className="flex items-center gap-2 min-w-0">
                <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
                  cloud_done
                </span>
                <div className="min-w-0">
                  <p className="font-label text-xs font-semibold truncate">
                    {googleUser.email}
                  </p>
                  <p className="font-body text-[11px] opacity-90 truncate">
                    {lang === 'hi'
                      ? 'Google Account जुड़ा है • Cloud Sync चालू'
                      : 'Google Account Connected • Cloud Sync Active'}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="w-full bg-amber-container text-on-amber-container rounded-[16px] border border-saffron-amber/30 px-3.5 py-2.5 flex flex-col gap-2 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="font-label text-xs font-semibold">
                    {lang === 'hi'
                      ? 'मोबाइल नंबर से लॉगिन (Local Mode)'
                      : 'Signed in via Mobile (Local Mode)'}
                  </p>
                  <p className="font-body text-[11px] opacity-90">
                    {lang === 'hi'
                      ? 'क्लाउड सिंक के लिए Google Account जोड़ें'
                      : 'Connect Google Account to sync bookings across devices'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onConnectGoogle}
                  disabled={isGoogleLoading}
                  className="min-h-[36px] px-3 py-1.5 rounded-[10px] bg-crimson-red text-on-crimson-red font-label text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-70"
                >
                  {isGoogleLoading
                    ? '...'
                    : lang === 'hi'
                      ? 'Google जोड़ें'
                      : 'Connect Google'}
                </button>
              </div>
              {googleAuthError && (
                <p className="font-body text-[11px] font-medium text-crimson-red">
                  {googleAuthError}
                </p>
              )}
            </div>
          )}

          {/* SUMMARY METRICS */}
          <section aria-label="Payment Summary" className="grid grid-cols-2 gap-2.5">
            <div className="bg-light-surface rounded-[20px] shadow-sm border border-light-outline-variant/40 p-3.5 flex flex-col gap-1">
              <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
                {lang === 'hi' ? 'कुल प्राप्त (Received)' : 'Total Received'}
              </span>
              <span className="font-headline text-[18px] font-bold text-whatsapp tabular-nums">
                {formatINR(totalReceivedSum)}
              </span>
            </div>
            <div className="bg-light-surface rounded-[20px] shadow-sm border border-light-outline-variant/40 p-3.5 flex flex-col gap-1">
              <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
                {lang === 'hi' ? 'कुल बकाया (Pending)' : 'Total Pending'}
              </span>
              <span className="font-headline text-[18px] font-bold text-crimson-red tabular-nums">
                {formatINR(totalPendingSum)}
              </span>
            </div>
          </section>

          <button
            type="button"
            onClick={() => {
              document
                .getElementById('bus-bookings-section')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            className="w-full bg-light-surface rounded-[16px] shadow-sm border border-light-outline-variant/40 px-4 py-3 flex items-center justify-between gap-2 hover:bg-light-surface-container-low transition-colors cursor-pointer text-left"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="material-symbols-outlined text-[20px] text-crimson-red shrink-0"
                aria-hidden="true"
              >
                directions_bus
              </span>
              <span className="font-title text-sm font-bold text-light-on-surface truncate">
                {lang === 'hi'
                  ? `बस बुकिंग व किराया (${bookings.length})`
                  : `All Bus Bookings (${bookings.length})`}
              </span>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-crimson-container text-on-crimson-container font-label text-[11px] font-semibold whitespace-nowrap shrink-0">
              {bookings.filter((b) => !b.priceSentAt).length} Pending Price
            </span>
          </button>

          {/* APP SHARE CARD */}
          <article className="w-full bg-amber-container text-on-amber-container rounded-[20px] shadow-sm border border-saffron-amber/30 p-4 flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="font-title text-[15px] font-bold text-on-amber-container">
                {lang === 'hi'
                  ? 'ग्राहकों के साथ ऐप शेयर करें'
                  : 'Share App with Customers'}
              </h2>
              <p className="font-body text-xs font-medium text-on-amber-container/90">
                {lang === 'hi'
                  ? 'WhatsApp पर लिंक भेजें'
                  : 'Send app link on WhatsApp'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleShareApp}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-[12px] bg-crimson-red text-on-crimson-red shadow-sm hover:opacity-95 shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                share
              </span>
              <span className="font-label text-xs font-semibold text-on-crimson-red whitespace-nowrap">
                Share App
              </span>
            </button>
          </article>

          {/* LIVE OFFER EDITOR */}
          <article className="w-full bg-light-surface text-light-on-surface rounded-[20px] shadow-md border border-light-outline-variant/40 p-4 flex flex-col gap-3">
            <header className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span
                  className="material-symbols-outlined text-[20px] text-saffron-amber"
                  aria-hidden="true"
                >
                  campaign
                </span>
                <h2 className="font-title text-[17px] font-bold text-light-on-surface">
                  {lang === 'hi'
                    ? 'लाइव ऑफर व सूचना अपडेट'
                    : 'Live Offer & Notice'}
                </h2>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-crimson-container text-on-crimson-container shrink-0">
                <span className="font-label text-[11px] font-semibold text-on-crimson-container">
                  Admin
                </span>
              </span>
            </header>

            <form onSubmit={handleOfferSubmit} className="flex flex-col gap-2.5">
              <textarea
                rows={2}
                value={offerDraft}
                onChange={(e) => setOfferDraft(e.target.value)}
                className="w-full px-3 py-2 rounded-[12px] bg-light-surface text-light-on-surface border border-light-outline-variant focus:border-crimson-red focus:ring-1 focus:ring-crimson-red font-body text-sm"
                placeholder="लाइव ऑफर या डिलीवरी सूचना लिखें..."
              />
              <div className="flex items-center justify-between gap-2">
                {offerSaved ? (
                  <span className="font-label text-xs font-semibold text-whatsapp inline-flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      check_circle
                    </span>
                    {lang === 'hi' ? 'ऐप में अपडेट हो गया' : 'Saved to App'}
                  </span>
                ) : (
                  <span className="font-body text-xs text-light-on-surface-variant">
                    {lang === 'hi'
                      ? 'होम स्क्रीन बैनर पर तुरंत दिखेगा'
                      : 'Updates top banner on Customer App'}
                  </span>
                )}
                <button
                  type="submit"
                  className="min-h-[40px] px-4 py-2 rounded-[12px] bg-crimson-red text-on-crimson-red font-label text-xs font-semibold shadow-sm hover:opacity-95 cursor-pointer shrink-0"
                >
                  {lang === 'hi' ? 'अपडेट करें' : 'Update Notice'}
                </button>
              </div>
            </form>
          </article>

          {/* ADMIN ONLY: EDIT / REMOVE APP PRODUCTS */}
          <article className="w-full bg-light-surface text-light-on-surface rounded-[20px] shadow-md border border-light-outline-variant/40 p-4 flex flex-col gap-3">
            <header className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span
                  className="material-symbols-outlined text-[20px] text-crimson-red"
                  aria-hidden="true"
                >
                  inventory_2
                </span>
                <h2 className="font-title text-[17px] font-bold text-light-on-surface">
                  {lang === 'hi'
                    ? 'प्रोडक्ट व ऐप कंट्रोल (Admin)'
                    : 'App Items (Edit / Remove)'}
                </h2>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-crimson-container text-on-crimson-container shrink-0">
                <span className="font-label text-[11px] font-semibold text-on-crimson-container">
                  Admin Only
                </span>
              </span>
            </header>

            <div className="flex flex-col divide-y divide-light-outline-variant/40">
              {products.map((product) => {
                const override = adminProducts[product.id];
                const title = override?.title || product.titleHi;
                const isRemoved = Boolean(override?.removed);
                const isEditingThis = editingProdId === product.id;

                return (
                  <div
                    key={product.id}
                    className="py-2.5 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="font-label text-xs font-semibold text-light-on-surface truncate">
                          {title}
                        </p>
                        <span
                          className={`font-body text-xs font-medium ${
                            isRemoved ? 'text-crimson-red' : 'text-whatsapp'
                          }`}
                        >
                          {isRemoved ? 'Removed from App' : 'Visible in App'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            isEditingThis
                              ? setEditingProdId(null)
                              : handleStartEditProd(product)
                          }
                          aria-label="Edit product title"
                          className="w-8 h-8 inline-flex items-center justify-center rounded-[10px] bg-light-surface-container text-light-on-surface hover:bg-amber-container cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            {isEditingThis ? 'close' : 'edit'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateAdminProduct(product.id, {
                              removed: !isRemoved,
                            })
                          }
                          aria-label={
                            isRemoved ? 'Restore product to app' : 'Remove product from app'
                          }
                          className={`w-8 h-8 inline-flex items-center justify-center rounded-[10px] hover:opacity-85 cursor-pointer ${
                            isRemoved
                              ? 'bg-whatsapp-container text-on-whatsapp-container'
                              : 'bg-crimson-container text-on-crimson-container'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            {isRemoved ? 'restore_from_trash' : 'delete'}
                          </span>
                        </button>
                      </div>
                    </div>

                    {isEditingThis && (
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="text"
                          value={editingProdTitle}
                          onChange={(e) => setEditingProdTitle(e.target.value)}
                          className="flex-1 px-2.5 py-1.5 rounded-[10px] bg-light-surface border border-light-outline-variant text-xs font-body focus:border-crimson-red focus:ring-1 focus:ring-crimson-red"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveProdTitle(product.id)}
                          className="px-3 py-1.5 rounded-[10px] bg-crimson-red text-on-crimson-red text-xs font-semibold cursor-pointer"
                        >
                          Save
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </article>

          {/* ADD CUSTOMER & PAYMENT DETAILS FORM */}
          <article className="w-full bg-light-surface text-light-on-surface rounded-[20px] shadow-md border border-light-outline-variant/40 p-4 flex flex-col gap-3">
            <header className="flex items-center gap-2">
              <span
                className="material-symbols-outlined text-[20px] text-crimson-red"
                aria-hidden="true"
              >
                person_add
              </span>
              <h2 className="font-title text-[17px] font-bold text-light-on-surface">
                {lang === 'hi'
                  ? 'नया ग्राहक जोड़ें (Add Customer)'
                  : 'Add Customer & Payment'}
              </h2>
            </header>

            <form onSubmit={handleAddCustomerSubmit} className="flex flex-col gap-3">
              <label className="w-full flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-light-on-surface">
                  {lang === 'hi'
                    ? 'ग्राहक का नाम (Customer Name)'
                    : 'Customer Name'}
                </span>
                <input
                  type="text"
                  required
                  value={custName}
                  onChange={(e) => setCustName(e.target.value)}
                  placeholder="जैसे: रमेश पाटीदार (सागवाड़ा)"
                  className="w-full px-3 py-2 rounded-[12px] bg-light-surface text-light-on-surface border border-light-outline-variant focus:border-crimson-red focus:ring-1 focus:ring-crimson-red font-body text-sm placeholder:text-light-outline"
                />
              </label>

              <div className="w-full flex flex-col gap-1">
                <label
                  htmlFor="add-customer-mobile"
                  className="font-label text-xs font-semibold text-light-on-surface"
                >
                  {lang === 'hi' ? 'मोबाइल नंबर (Optional)' : 'Mobile Number (Optional)'}
                </label>
                <div className="flex items-stretch gap-2">
                  <input
                    id="add-customer-mobile"
                    type="tel"
                    inputMode="numeric"
                    value={custPhone}
                    onChange={(e) => {
                      setCustPhone(e.target.value);
                      if (contactPickerMsg) setContactPickerMsg(null);
                    }}
                    placeholder="98290XXXXX"
                    className="flex-1 min-w-0 px-3 py-2 rounded-[12px] bg-light-surface text-light-on-surface border border-light-outline-variant focus:border-crimson-red focus:ring-1 focus:ring-crimson-red font-mono text-[13px] font-bold tabular-nums placeholder:text-light-outline"
                  />
                  <button
                    type="button"
                    onClick={handlePickContact}
                    className="min-h-[42px] px-3 py-2 rounded-[12px] bg-amber-container text-on-amber-container border border-saffron-amber/40 hover:opacity-95 transition-opacity inline-flex items-center justify-center gap-1.5 font-label text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      contacts
                    </span>
                    <span>Contact se Chune</span>
                  </button>
                </div>
                {contactPickerMsg && (
                  <p
                    role="status"
                    className="mt-1 rounded-[10px] bg-crimson-container px-2.5 py-1.5 font-body text-xs font-medium text-on-crimson-container"
                  >
                    {contactPickerMsg}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-[110px_1fr] gap-2.5">
                <label className="w-full flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-light-on-surface">
                    {lang === 'hi' ? 'उम्र (Age)' : 'Age (Optional)'}
                  </span>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    value={custAge}
                    onChange={(e) => setCustAge(e.target.value)}
                    placeholder="28"
                    className="w-full px-3 py-2 rounded-[12px] bg-light-surface text-light-on-surface border border-light-outline-variant focus:border-crimson-red focus:ring-1 focus:ring-crimson-red font-mono text-[13px] font-bold tabular-nums placeholder:text-light-outline"
                  />
                </label>

                <div className="w-full flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-light-on-surface">
                    {lang === 'hi'
                      ? 'सीट प्रकार (Seat Type)'
                      : 'Type of Seat (Optional)'}
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {SEAT_TYPE_OPTIONS.map((opt) => {
                      const isSelected = custSeatType === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() =>
                            setCustSeatType((prev) =>
                              prev === opt.value ? '' : opt.value
                            )
                          }
                          aria-pressed={isSelected}
                          className={`min-h-[38px] px-2 py-1.5 rounded-[10px] font-label text-[11px] font-semibold border transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-crimson-red text-on-crimson-red border-crimson-red shadow-sm'
                              : 'bg-light-surface text-light-on-surface border-light-outline-variant hover:bg-light-surface-container-low'
                          }`}
                        >
                          {opt.labelEn}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <label className="w-full flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-light-on-surface">
                  {lang === 'hi' ? 'प्रोडक्ट / बस (Optional)' : 'Item (Optional)'}
                </span>
                <input
                  type="text"
                  value={custItem}
                  onChange={(e) => setCustItem(e.target.value)}
                  placeholder="7 kg आटा चक्की"
                  className="w-full px-3 py-2 rounded-[12px] bg-light-surface text-light-on-surface border border-light-outline-variant focus:border-crimson-red focus:ring-1 focus:ring-crimson-red font-body text-sm placeholder:text-light-outline"
                />
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="w-full flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-light-on-surface">
                    {lang === 'hi' ? 'कुल राशि (Total ₹)' : 'Total Amount (₹)'}
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={custTotal}
                    onChange={(e) => setCustTotal(e.target.value)}
                    placeholder="16500"
                    className="w-full px-2.5 py-2 rounded-[12px] bg-light-surface text-light-on-surface border border-light-outline-variant focus:border-crimson-red focus:ring-1 focus:ring-crimson-red font-mono text-[13px] font-bold tabular-nums placeholder:text-light-outline"
                  />
                </label>

                <label className="w-full flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-light-on-surface">
                    {lang === 'hi'
                      ? 'प्राप्त राशि (Received ₹)'
                      : 'Received (₹)'}
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={custReceived}
                    onChange={(e) => setCustReceived(e.target.value)}
                    placeholder="12000"
                    className="w-full px-2.5 py-2 rounded-[12px] bg-light-surface text-light-on-surface border border-light-outline-variant focus:border-crimson-red focus:ring-1 focus:ring-crimson-red font-mono text-[13px] font-bold tabular-nums placeholder:text-light-outline"
                  />
                </label>
              </div>

              <div className="bg-light-surface-container-low rounded-[12px] px-3 py-2 flex items-center justify-between">
                <span className="font-label text-xs font-semibold text-light-on-surface-variant">
                  {lang === 'hi'
                    ? 'बकाया राशि (Auto Pending):'
                    : 'Pending Balance:'}
                </span>
                <span className="font-title text-[15px] font-bold text-crimson-red tabular-nums">
                  {formatINR(calcPending)}
                </span>
              </div>

              <button
                type="submit"
                className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[12px] bg-crimson-red text-on-crimson-red shadow-sm hover:opacity-95 transition-opacity duration-150 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  save
                </span>
                <span className="font-label text-sm font-bold text-on-crimson-red">
                  {lang === 'hi'
                    ? 'ग्राहक सेव करें / Save Customer'
                    : 'Save Customer Entry'}
                </span>
              </button>
            </form>
          </article>
        </div>

        {/* RIGHT COLUMN: Bus Bookings, Customer Ledger & Bank/UPI + Summary Tabs */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          {/* BUS BOOKINGS & EDITABLE TICKET PRICE */}
          <section
            id="bus-bookings-section"
            aria-label="Bus Bookings and Ticket Price"
            className="flex flex-col gap-3 scroll-mt-20"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span
                  className="material-symbols-outlined text-[20px] text-crimson-red"
                  aria-hidden="true"
                >
                  directions_bus
                </span>
                <h2 className="font-title text-[17px] font-bold text-light-on-surface">
                  {lang === 'hi'
                    ? 'बस बुकिंग व टिकट किराया'
                    : 'Bus Bookings & Ticket Price'}
                </h2>
              </div>
              <div className="flex items-center gap-1 bg-light-surface-container p-1 rounded-[10px]">
                <button
                  type="button"
                  onClick={() => setBookingFilter('all')}
                  className={`px-2.5 py-1 rounded-[8px] font-label text-[11px] font-semibold cursor-pointer transition-colors ${
                    bookingFilter === 'all'
                      ? 'bg-crimson-red text-on-crimson-red shadow-sm'
                      : 'text-light-on-surface-variant'
                  }`}
                >
                  All ({bookings.length})
                </button>
                <button
                  type="button"
                  onClick={() => setBookingFilter('daily')}
                  className={`px-2.5 py-1 rounded-[8px] font-label text-[11px] font-semibold cursor-pointer transition-colors ${
                    bookingFilter === 'daily'
                      ? 'bg-crimson-red text-on-crimson-red shadow-sm'
                      : 'text-light-on-surface-variant'
                  }`}
                >
                  Daily
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              {visibleBookings.length === 0 && (
                <div className="bg-light-surface rounded-[20px] border border-light-outline-variant/50 p-5 text-center text-light-on-surface-variant">
                  <p className="font-body text-sm">
                    {bookingFilter === 'daily'
                      ? lang === 'hi'
                        ? 'आज की कोई बस बुकिंग नहीं आई है।'
                        : 'No daily bus bookings for today yet.'
                      : lang === 'hi'
                        ? 'अभी कोई बस बुकिंग नहीं आई है।'
                        : 'No bus bookings received yet.'}
                  </p>
                </div>
              )}

              {visibleBookings.map((booking) => {
                const draftValue =
                  priceDrafts[booking.id] ?? String(booking.ticketPrice);
                const isSent = Boolean(booking.priceSentAt);

                return (
                  <article
                    key={booking.id}
                    className="w-full bg-light-surface text-light-on-surface rounded-[20px] shadow-sm border border-light-outline-variant/50 p-4 flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="font-title text-[15px] font-bold text-light-on-surface">
                            {booking.passengerName}
                          </h3>
                          <span className="px-2 py-0.5 rounded-full bg-amber-container text-on-amber-container font-label text-[11px] font-semibold">
                            {getSeatTypeLabel(booking.seatType)}
                          </span>
                          {booking.age && (
                            <span className="px-2 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-[11px] font-semibold tabular-nums">
                              Age: {booking.age}
                            </span>
                          )}
                        </div>
                        <p className="font-body text-xs font-medium text-light-on-surface-variant mt-0.5">
                          {booking.route} • {booking.travelDate} • {booking.seats}{' '}
                          {booking.seats === 1 ? 'Seat' : 'Seats'}
                        </p>
                        <a
                          href={`tel:${booking.phone}`}
                          className="inline-flex items-center gap-1 font-mono text-xs font-bold text-crimson-red hover:underline mt-1 tabular-nums"
                        >
                          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                            call
                          </span>
                          <span>{booking.phone}</span>
                        </a>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`px-2.5 py-1 rounded-full font-label text-[11px] font-semibold ${
                            isSent
                              ? 'bg-whatsapp-container text-on-whatsapp-container'
                              : 'bg-crimson-container text-on-crimson-container'
                          }`}
                        >
                          {isSent ? 'Price Sent' : 'Pending'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteBooking(booking.id);
                            onShowToast(
                              lang === 'hi'
                                ? `${booking.passengerName} की बुकिंग हटाई गई`
                                : `Deleted booking for ${booking.passengerName}`
                            );
                          }}
                          aria-label={`Delete booking for ${booking.passengerName}`}
                          className="w-8 h-8 inline-flex items-center justify-center rounded-[10px] bg-crimson-container text-on-crimson-container hover:opacity-85 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            delete
                          </span>
                        </button>
                      </div>
                    </div>

                    <div className="bg-light-surface-container-low rounded-[14px] p-3 flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor={`ticket-price-${booking.id}`}
                          className="font-label text-xs font-semibold text-light-on-surface"
                        >
                          {lang === 'hi'
                            ? 'टिकट किराया (Ticket Price ₹ - Editable)'
                            : 'Ticket Price (₹ - Editable)'}
                        </label>
                        <span className="font-title text-sm font-bold text-crimson-red tabular-nums">
                          {formatINR(getDraftPrice(booking))}
                        </span>
                      </div>

                      <div className="flex flex-wrap sm:flex-nowrap items-stretch gap-2">
                        <input
                          id={`ticket-price-${booking.id}`}
                          type="number"
                          min="0"
                          value={draftValue}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPriceDrafts((prev) => ({
                              ...prev,
                              [booking.id]: val,
                            }));
                            const numeric = parseInt(val || '0', 10);
                            if (!Number.isNaN(numeric) && numeric >= 0) {
                              onUpdateBookingPrice(booking.id, numeric);
                            }
                          }}
                          placeholder="Enter ticket price ₹"
                          className="flex-1 min-w-[110px] px-3 py-2 rounded-[10px] bg-white text-light-on-surface border border-light-outline-variant focus:border-crimson-red focus:ring-1 focus:ring-crimson-red font-mono text-[13px] font-bold tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveBookingPrice(booking)}
                          className="min-h-[40px] px-3 py-2 rounded-[10px] bg-light-surface border border-light-outline-variant text-light-on-surface hover:bg-amber-container font-label text-xs font-semibold cursor-pointer shrink-0"
                        >
                          {lang === 'hi' ? 'सेव करें' : 'Save Price'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSendBookingPrice(booking)}
                          className="min-h-[40px] px-3.5 py-2 rounded-[10px] bg-whatsapp text-on-whatsapp shadow-sm hover:opacity-95 inline-flex items-center justify-center gap-1.5 font-label text-xs font-semibold cursor-pointer shrink-0"
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            send
                          </span>
                          <span>
                            {lang === 'hi' ? 'किराया भेजें' : 'Send Ticket Price'}
                          </span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* CUSTOMER PAYMENT LIST & WHATSAPP NOTIFICATIONS */}
          <section aria-label="Customer Payment List" className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-[17px] font-bold text-light-on-surface">
                {lang === 'hi'
                  ? 'ग्राहक खाता व नोटिफिकेशन'
                  : 'Customer Ledger & Alerts'}
              </h2>
              <span className="font-label text-[11px] font-semibold text-light-on-surface-variant tabular-nums">
                {customers.length} Customers
              </span>
            </div>

            <div className="flex flex-col gap-3">
              {customers.length === 0 && (
                <div className="bg-light-surface rounded-[20px] border border-light-outline-variant/50 p-6 text-center text-light-on-surface-variant">
                  <p className="font-body text-sm">
                    {lang === 'hi'
                      ? 'कोई ग्राहक रिकॉर्ड नहीं है। ऊपर से नया ग्राहक जोड़ें।'
                      : 'No customer entries yet. Add a customer using the form.'}
                  </p>
                </div>
              )}

              {customers.map((customer) => {
                const pending = Math.max(0, customer.total - customer.received);
                const isPaid = pending === 0;
                const waText = isPaid
                  ? `नमस्ते ${customer.name}, साँवरिया ग्रुप की ओर से पूरा पेमेंट ${formatINR(customer.total)} प्राप्त हो गया है। धन्यवाद!`
                  : `नमस्ते ${customer.name}, साँवरिया ग्रुप की ओर से ${customer.item} का पेमेंट विवरण: कुल ${formatINR(customer.total)}, जमा ${formatINR(customer.received)}, बकाया ${formatINR(pending)}।`;
                const waUrl = buildWhatsAppLink(customer.phone, waText);

                return (
                  <article
                    key={customer.id}
                    className="w-full bg-light-surface text-light-on-surface rounded-[20px] shadow-sm border border-light-outline-variant/50 p-4 flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="font-title text-[15px] font-bold text-light-on-surface">
                            {customer.name}
                          </h3>
                          {customer.seatType && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-container text-on-amber-container font-label text-[11px] font-semibold">
                              {getSeatTypeLabel(customer.seatType)}
                            </span>
                          )}
                          {customer.age && (
                            <span className="px-2 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-[11px] font-semibold tabular-nums">
                              Age: {customer.age}
                            </span>
                          )}
                        </div>
                        <p className="font-body text-xs font-medium text-light-on-surface-variant">
                          {customer.phone
                            ? `${customer.item} • ${customer.phone}`
                            : customer.item}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`px-2.5 py-1 rounded-full ${
                            isPaid
                              ? 'bg-whatsapp-container text-on-whatsapp-container'
                              : 'bg-crimson-container text-on-crimson-container'
                          }`}
                        >
                          <span className="font-label text-[11px] font-semibold">
                            {isPaid ? 'Paid' : 'Pending'}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteCustomer(customer.id);
                            onShowToast(
                              lang === 'hi'
                                ? `${customer.name} को हटाया गया`
                                : `Deleted ${customer.name}`
                            );
                          }}
                          aria-label={`Delete ${customer.name}`}
                          title={lang === 'hi' ? 'ग्राहक हटाएं' : 'Delete Customer'}
                          className="w-8 h-8 inline-flex items-center justify-center rounded-[10px] bg-crimson-container text-on-crimson-container hover:opacity-85 transition-opacity cursor-pointer"
                        >
                          <span
                            className="material-symbols-outlined text-[18px]"
                            aria-hidden="true"
                          >
                            delete
                          </span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 bg-light-surface-container-low rounded-[16px] p-2.5 text-center">
                      <div>
                        <span className="font-label text-[11px] font-semibold text-light-on-surface-variant block">
                          Total
                        </span>
                        <span className="font-label text-xs font-semibold text-light-on-surface tabular-nums">
                          {formatINR(customer.total)}
                        </span>
                      </div>
                      <div>
                        <span className="font-label text-[11px] font-semibold text-light-on-surface-variant block">
                          Received
                        </span>
                        <span className="font-label text-xs font-semibold text-whatsapp tabular-nums">
                          {formatINR(customer.received)}
                        </span>
                      </div>
                      <div>
                        <span className="font-label text-[11px] font-semibold text-light-on-surface-variant block">
                          Pending
                        </span>
                        <span
                          className={`font-label text-xs font-semibold tabular-nums ${
                            isPaid ? 'text-light-on-surface' : 'text-crimson-red'
                          }`}
                        >
                          {formatINR(pending)}
                        </span>
                      </div>
                    </div>

                    {payingCustomerId === customer.id && (
                      <div className="flex items-center gap-2 bg-amber-container/50 p-2 rounded-[12px]">
                        <input
                          type="number"
                          min="1"
                          max={pending}
                          value={payAmountInput}
                          onChange={(e) => setPayAmountInput(e.target.value)}
                          placeholder={`₹ (Max ${pending})`}
                          className="flex-1 px-2.5 py-1.5 rounded-[10px] bg-white border border-light-outline-variant text-xs font-mono font-bold tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={() => handleConfirmPayment(customer.id)}
                          className="px-3 py-1.5 rounded-[10px] bg-whatsapp text-white text-xs font-semibold cursor-pointer"
                        >
                          Save ₹
                        </button>
                        <button
                          type="button"
                          onClick={() => setPayingCustomerId(null)}
                          className="px-2 py-1.5 rounded-[10px] bg-light-surface-container text-xs font-semibold cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      {customer.phone ? (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-[12px] bg-whatsapp text-on-whatsapp shadow-sm hover:opacity-95 transition-opacity duration-150"
                        >
                          <span
                            className="material-symbols-outlined text-[18px]"
                            aria-hidden="true"
                          >
                            notifications_active
                          </span>
                          <span className="font-label text-xs font-semibold text-on-whatsapp">
                            {isPaid
                              ? 'Send Receipt on WhatsApp'
                              : 'Send Notification on WhatsApp'}
                          </span>
                        </a>
                      ) : (
                        <span className="flex-1 text-xs font-body text-light-on-surface-variant">
                          {lang === 'hi'
                            ? 'WhatsApp नंबर दर्ज नहीं है'
                            : 'No mobile number added'}
                        </span>
                      )}
                      {!isPaid && (
                        <button
                          type="button"
                          onClick={() => {
                            setPayingCustomerId(customer.id);
                            setPayAmountInput(String(pending));
                          }}
                          title="Record Payment"
                          className="min-h-[42px] px-3 py-2 rounded-[12px] bg-light-surface-container text-light-on-surface hover:bg-amber-container font-label text-xs font-semibold cursor-pointer shrink-0"
                        >
                          + जमा
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* BUSINESS REPORT SUMMARY (Daily / Monthly / Annual) */}
          <article className="w-full bg-light-surface text-light-on-surface rounded-[20px] shadow-md border border-light-outline-variant/40 p-4 flex flex-col gap-3">
            <header className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-title text-[16px] font-bold text-light-on-surface">
                {lang === 'hi' ? 'बिजनेस रिपोर्ट (Summary)' : 'Business Summary'}
              </h2>
              <div
                role="tablist"
                aria-label="Report period"
                className="flex items-center gap-1 bg-light-surface-container p-1 rounded-[12px]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={reportTab === 'daily'}
                  onClick={() => setReportTab('daily')}
                  className={`px-2.5 py-1 rounded-[8px] font-label text-xs font-semibold transition-colors cursor-pointer ${
                    reportTab === 'daily'
                      ? 'bg-crimson-red text-on-crimson-red shadow-sm'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-high'
                  }`}
                >
                  Daily
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={reportTab === 'monthly'}
                  onClick={() => setReportTab('monthly')}
                  className={`px-2.5 py-1 rounded-[8px] font-label text-xs font-semibold transition-colors cursor-pointer ${
                    reportTab === 'monthly'
                      ? 'bg-crimson-red text-on-crimson-red shadow-sm'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-high'
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={reportTab === 'annual'}
                  onClick={() => setReportTab('annual')}
                  className={`px-2.5 py-1 rounded-[8px] font-label text-xs font-semibold transition-colors cursor-pointer ${
                    reportTab === 'annual'
                      ? 'bg-crimson-red text-on-crimson-red shadow-sm'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-high'
                  }`}
                >
                  Annual
                </button>
              </div>
            </header>

            {reportTab === 'daily' && (
              <div className="flex items-center justify-between gap-2 bg-light-surface-container-low rounded-[12px] px-3 py-2">
                <label
                  htmlFor="daily-report-date"
                  className="font-label text-xs font-semibold text-light-on-surface-variant"
                >
                  {lang === 'hi' ? 'दैनिक तारीख (Daily Bus Date):' : 'Daily Report Date:'}
                </label>
                <input
                  id="daily-report-date"
                  type="date"
                  value={reportDate}
                  onChange={(e) => setReportDate(e.target.value || todayDate)}
                  className="px-2.5 py-1 rounded-[8px] bg-white border border-light-outline-variant font-mono text-xs font-bold text-light-on-surface tabular-nums"
                />
              </div>
            )}

            <div className="grid grid-cols-3 gap-2 text-center bg-light-surface-container-low rounded-[16px] p-3">
              <div>
                <span className="font-label text-[11px] text-light-on-surface-variant block">
                  Chakki Sales
                </span>
                <span className="font-title text-sm font-bold text-light-on-surface tabular-nums">
                  {summaryChakkiSales} Units
                </span>
              </div>
              <div>
                <span className="font-label text-[11px] text-light-on-surface-variant block">
                  {reportTab === 'daily' ? 'Daily Bus' : 'Bus Bookings'}
                </span>
                <span className="font-title text-sm font-bold text-crimson-red tabular-nums">
                  {summaryBusSeats} Seats
                </span>
              </div>
              <div>
                <span className="font-label text-[11px] text-light-on-surface-variant block">
                  {reportTab === 'annual' ? 'Total Turnover' : 'Collection'}
                </span>
                <span className="font-title text-sm font-bold text-whatsapp tabular-nums">
                  {formatINR(summaryCollection)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownloadSummary}
              className="min-h-[42px] w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[12px] bg-crimson-red text-on-crimson-red shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                download
              </span>
              <span className="font-label text-xs font-semibold text-on-crimson-red">
                {lang === 'hi'
                  ? 'Summary डाउनलोड करें (Excel / CSV)'
                  : 'Download Summary (Excel / CSV)'}
              </span>
            </button>
          </article>

          {/* BANK DETAILS & UPI QR */}
          <article className="w-full bg-light-surface text-light-on-surface rounded-[20px] shadow-md border border-light-outline-variant/40 p-4 flex flex-col gap-3">
            <header className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="material-symbols-outlined text-[20px] text-crimson-red"
                  aria-hidden="true"
                >
                  qr_code_2
                </span>
                <h2 className="font-title text-[16px] font-bold text-light-on-surface">
                  {lang === 'hi'
                    ? 'बैंक खाता व UPI QR पेमेंट'
                    : 'Bank & UPI QR Details'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setBankDraft(bankDetails);
                  setIsEditingBank((prev) => !prev);
                }}
                className="px-3 py-1 rounded-[10px] bg-light-surface-container text-xs font-semibold text-light-on-surface hover:bg-amber-container cursor-pointer"
              >
                {isEditingBank ? 'Cancel' : 'Edit'}
              </button>
            </header>

            {!isEditingBank ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3 bg-light-surface-container-low rounded-[16px] p-3">
                  <div className="w-20 h-20 rounded-[12px] overflow-hidden bg-white border border-light-outline-variant/40 shrink-0">
                    <ResilientImage
                      src={bankDetails.qrImageUrl}
                      alt="UPI Payment QR Code"
                      fallbackIcon="qr_code_2"
                      fallbackLabel="UPI QR"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0 flex-1 flex flex-col gap-0.5 text-xs">
                    <p className="font-title font-bold text-light-on-surface truncate">
                      {bankDetails.accountName}
                    </p>
                    <p className="font-body text-light-on-surface-variant truncate">
                      {bankDetails.bankName}
                    </p>
                    <p className="font-mono font-bold text-light-on-surface tabular-nums">
                      A/C: {bankDetails.accountNo}
                    </p>
                    <p className="font-mono font-bold text-light-on-surface-variant tabular-nums">
                      IFSC: {bankDetails.ifsc}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 bg-light-surface-container rounded-[12px] px-3 py-2">
                  <span className="font-mono text-xs font-bold text-light-on-surface truncate">
                    {bankDetails.upiId}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyUpi}
                    className="px-2.5 py-1 rounded-[8px] bg-light-surface text-crimson-red font-label text-xs font-semibold shadow-sm cursor-pointer shrink-0"
                  >
                    Copy UPI
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleShareBankQr}
                  className="min-h-[42px] w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-[12px] bg-whatsapp text-on-whatsapp font-label text-xs font-semibold shadow-sm hover:opacity-95 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    share
                  </span>
                  <span>
                    {lang === 'hi'
                      ? 'WhatsApp पर बैंक व QR भेजें'
                      : 'Share Bank & UPI on WhatsApp'}
                  </span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSaveBank} className="flex flex-col gap-2.5">
                <input
                  type="text"
                  required
                  value={bankDraft.accountName}
                  onChange={(e) =>
                    setBankDraft({ ...bankDraft, accountName: e.target.value })
                  }
                  placeholder="Account Name"
                  className="w-full px-3 py-2 rounded-[12px] border border-light-outline-variant text-sm"
                />
                <input
                  type="text"
                  required
                  value={bankDraft.bankName}
                  onChange={(e) =>
                    setBankDraft({ ...bankDraft, bankName: e.target.value })
                  }
                  placeholder="Bank Name"
                  className="w-full px-3 py-2 rounded-[12px] border border-light-outline-variant text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={bankDraft.accountNo}
                    onChange={(e) =>
                      setBankDraft({ ...bankDraft, accountNo: e.target.value })
                    }
                    placeholder="Account No"
                    className="w-full px-2.5 py-2 rounded-[12px] border border-light-outline-variant font-mono text-xs font-bold"
                  />
                  <input
                    type="text"
                    required
                    value={bankDraft.ifsc}
                    onChange={(e) =>
                      setBankDraft({ ...bankDraft, ifsc: e.target.value })
                    }
                    placeholder="IFSC Code"
                    className="w-full px-2.5 py-2 rounded-[12px] border border-light-outline-variant font-mono text-xs font-bold"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={bankDraft.upiId}
                  onChange={(e) =>
                    setBankDraft({ ...bankDraft, upiId: e.target.value })
                  }
                  placeholder="UPI ID"
                  className="w-full px-3 py-2 rounded-[12px] border border-light-outline-variant font-mono text-xs font-bold"
                />
                <label className="text-xs font-semibold text-light-on-surface-variant">
                  Update QR Image (Optional)
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleBankQrUpload}
                    className="mt-1 w-full text-xs"
                  />
                </label>
                <button
                  type="submit"
                  className="min-h-[42px] w-full rounded-[12px] bg-crimson-red text-on-crimson-red font-label text-xs font-semibold cursor-pointer"
                >
                  Save Bank Details
                </button>
              </form>
            )}
          </article>
        </div>
      </main>
    </div>
  );
}
