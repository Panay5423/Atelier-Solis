import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Star,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSalon } from '../context/SalonContext';
import { SERVICE_CATEGORIES } from '../data/seedData';
import type { Appointment, PageRoute, PaymentMethod, ServiceCategory, Stylist } from '../types/salon';
import {
  buildCalendarICS,
  buildWhatsAppBookingUrl,
  calculateLoyaltyDiscount,
  calculateSelectionTotals,
  evaluatePromoCode,
  formatDateDisplay,
  formatDuration,
  formatINR,
  formatTimeSlotLabel,
  getTodayISO,
  isSlotUnavailable,
  resolveAvailableStylist,
  TIME_SLOTS,
  validateCustomerDetails,
} from '../utils/bookingLogic';
import { MediaImage } from './MediaImage';
import { EDITORIAL_EASE } from './MotionPrimitives';

interface BookingPageProps {
  initialServiceId?: string | null;
  initialStylistId?: string | null;
  initialPackageId?: string | null;
  onNavigate: (route: PageRoute) => void;
}

const STEPS = [
  'Select Service',
  'Choose Stylist',
  'Date & Time',
  'Your Details',
  'Summary',
  'Confirmation',
];

function buildCalendarDays(year: number, monthIndex: number): (string | null)[] {
  const firstDay = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells: (string | null)[] = Array(firstDay).fill(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(
      `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    );
  }
  return cells;
}

export function BookingPage({
  initialServiceId,
  initialStylistId,
  initialPackageId,
  onNavigate,
}: BookingPageProps) {
  const { state, currentUser, createAppointment } = useSalon();
  const today = getTodayISO();
  const initialNow = new Date();

  const [step, setStep] = useState(1);
  const [activeCategory, setActiveCategory] = useState<ServiceCategory | 'All'>('All');
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>(
    initialServiceId ? [initialServiceId] : []
  );
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(
    initialPackageId || null
  );
  const [selectedStylistId, setSelectedStylistId] = useState<string>(initialStylistId || 'any');
  const [previewStylist, setPreviewStylist] = useState<Stylist | null>(null);

  const [calYear, setCalYear] = useState(initialNow.getFullYear());
  const [calMonth, setCalMonth] = useState(initialNow.getMonth());
  const [selectedDate, setSelectedDate] = useState<string>(today);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('');

  const [fullName, setFullName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [isFirstTime, setIsFirstTime] = useState(!currentUser);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromoCode, setAppliedPromoCode] = useState<string>('');
  const [promoFeedback, setPromoFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [useLoyalty, setUseLoyalty] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('razorpay');
  const [razorpayModalOpen, setRazorpayModalOpen] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<Appointment | null>(null);

  const selectedPackage = selectedPackageId
    ? state.packages.find((p) => p.id === selectedPackageId) || null
    : null;

  const totals = useMemo(
    () => calculateSelectionTotals(state.services, selectedServiceIds, selectedPackage),
    [state.services, selectedServiceIds, selectedPackage]
  );

  const promoResult = useMemo(() => {
    if (!appliedPromoCode) return { valid: false, discount: 0, message: '' };
    return evaluatePromoCode(appliedPromoCode, totals.subtotal, state.promoCodes);
  }, [appliedPromoCode, totals.subtotal, state.promoCodes]);

  const afterPromo = Math.max(0, totals.subtotal - (promoResult.valid ? promoResult.discount : 0));
  const loyaltyCalc = useMemo(() => {
    if (!useLoyalty || !currentUser || currentUser.loyaltyPoints <= 0) {
      return { pointsApplied: 0, discount: 0 };
    }
    return calculateLoyaltyDiscount(currentUser.loyaltyPoints, afterPromo);
  }, [useLoyalty, currentUser, afterPromo]);

  const finalTotal = Math.max(0, afterPromo - loyaltyCalc.discount);

  const calendarCells = useMemo(() => buildCalendarDays(calYear, calMonth), [calYear, calMonth]);
  const monthLabel = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(
    new Date(calYear, calMonth, 1)
  );

  const visibleServices = useMemo(
    () =>
      activeCategory === 'All'
        ? state.services
        : state.services.filter((s) => s.category === activeCategory),
    [state.services, activeCategory]
  );

  const toggleService = (serviceId: string) => {
    setSelectedPackageId(null);
    setSelectedServiceIds((prev) =>
      prev.includes(serviceId) ? prev.filter((id) => id !== serviceId) : [...prev, serviceId]
    );
  };

  const handleApplyPromo = () => {
    const res = evaluatePromoCode(promoInput, totals.subtotal, state.promoCodes);
    setPromoFeedback({ ok: res.valid, message: res.message });
    if (res.valid) {
      setAppliedPromoCode(res.promo!.code);
    } else {
      setAppliedPromoCode('');
    }
  };

  const canContinueStep = (s: number) => {
    if (s === 1) return selectedServiceIds.length > 0 || Boolean(selectedPackageId);
    if (s === 2) return Boolean(selectedStylistId);
    if (s === 3) return Boolean(selectedDate && selectedTimeSlot);
    if (s === 4) return true;
    return true;
  };

  const goNext = () => {
    setBookingError('');
    if (step === 1 && !canContinueStep(1)) {
      setBookingError('Please select at least one service or a package to continue.');
      return;
    }
    if (step === 3 && !selectedTimeSlot) {
      setBookingError('Please select an available time slot.');
      return;
    }
    if (step === 4) {
      const check = validateCustomerDetails({ name: fullName, phone, email });
      setFieldErrors(check.errors);
      if (!check.valid) return;
    }
    setStep((prev) => Math.min(5, prev + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const finalizeBooking = (method: PaymentMethod, paymentRef?: string) => {
    setBookingError('');
    const resolvedStylist = resolveAvailableStylist({
      stylistId: selectedStylistId,
      date: selectedDate,
      timeSlot: selectedTimeSlot,
      appointments: state.appointments,
      blockedSlots: state.blockedSlots,
      stylists: state.stylists,
    });
    if (!resolvedStylist) {
      setBookingError('That slot was just reserved. Please step back and pick another time.');
      setRazorpayModalOpen(false);
      return;
    }

    const result = createAppointment({
      userId: currentUser?.id,
      customerName: fullName.trim(),
      customerPhone: phone.trim(),
      customerEmail: email.trim(),
      isFirstTime,
      specialInstructions: specialInstructions.trim(),
      serviceIds: selectedPackage ? selectedPackage.includedServiceIds : selectedServiceIds,
      serviceNames: totals.names,
      packageId: selectedPackage?.id,
      packageName: selectedPackage?.name,
      stylistId: resolvedStylist.id,
      stylistName: resolvedStylist.name,
      date: selectedDate,
      timeSlot: selectedTimeSlot,
      durationMinutes: totals.durationMinutes,
      subtotal: totals.subtotal,
      discountAmount: promoResult.valid ? promoResult.discount : 0,
      promoCode: promoResult.valid ? promoResult.promo?.code : undefined,
      loyaltyPointsUsed: loyaltyCalc.pointsApplied,
      loyaltyDiscount: loyaltyCalc.discount,
      totalAmount: finalTotal,
      paymentMethod: method,
      paymentStatus: method === 'razorpay' ? 'paid' : 'pay_at_salon',
      paymentRef,
    });

    setRazorpayModalOpen(false);
    if (!result.ok || !result.appointment) {
      setBookingError(result.error || 'Could not confirm booking.');
      return;
    }
    setConfirmedBooking(result.appointment);
    setStep(6);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmClick = () => {
    if (paymentMethod === 'razorpay') {
      setRazorpayModalOpen(true);
    } else {
      finalizeBooking('cash');
    }
  };

  const downloadICS = (appt: Appointment) => {
    const ics = buildCalendarICS(appt);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${appt.id}.ics`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const selectedStylistObj =
    selectedStylistId === 'any'
      ? null
      : state.stylists.find((s) => s.id === selectedStylistId) || null;

  return (
    <div className="bg-[#F8F5F0] pt-28 pb-24">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="mb-10">
          <p className="text-sm text-[#9A7A45] mb-2">Online Appointment</p>
          <h1 className="font-serif-display text-4xl sm:text-5xl text-[#141312]">
            {step === 6 ? 'Appointment confirmed' : 'Reserve your studio experience'}
          </h1>
        </div>

        {/* Animated Progress Stepper */}
        <ol className="grid grid-cols-3 sm:grid-cols-6 gap-3 mb-12" aria-label="Booking progress">
          {STEPS.map((label, idx) => {
            const num = idx + 1;
            const active = num === step;
            const done = num < step;
            return (
              <li key={label} className="space-y-2">
                <div className="h-1 bg-[#D8D0C4] overflow-hidden">
                  <motion.div
                    initial={false}
                    animate={{ width: done || active ? '100%' : '0%' }}
                    transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                    className={`h-full ${done ? 'bg-[#141312]' : 'bg-[#B4925A]'}`}
                  />
                </div>
                <p
                  className={`text-xs truncate ${
                    active ? 'text-[#141312] font-medium' : done ? 'text-[#5F5A52]' : 'text-[#5F5A52]/60'
                  }`}
                >
                  {num}. {label}
                </p>
              </li>
            );
          })}
        </ol>

        {bookingError && (
          <div className="mb-6 p-4 bg-[#9E2A2B]/8 border border-[#9E2A2B]/25 text-sm text-[#9E2A2B]">
            {bookingError}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Main Step Body */}
          <div className={step === 6 ? 'lg:col-span-12' : 'lg:col-span-8'}>
            <AnimatePresence mode="wait">
              <motion.div
                key={`step-${step}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
              >
                {/* STEP 1: SELECT SERVICE */}
                {step === 1 && (
                  <div className="space-y-6">
                    {selectedPackage && (
                      <div className="bg-[#141312] text-[#F8F5F0] p-6 flex items-center justify-between gap-4">
                        <div>
                          <p className="text-xs text-[#D1B47E] mb-1">Selected Package</p>
                          <p className="font-serif-display text-2xl">{selectedPackage.name}</p>
                          <p className="text-xs text-[#F8F5F0]/70 mt-1 tabular-nums">
                            {formatINR(selectedPackage.price)} · {selectedPackage.validity}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedPackageId(null)}
                          className="text-xs text-[#D1B47E] hover:text-[#F8F5F0] underline cursor-pointer"
                        >
                          Switch to Services
                        </button>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                      {(['All', ...SERVICE_CATEGORIES] as const).map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setActiveCategory(cat)}
                          className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                            activeCategory === cat
                              ? 'bg-[#141312] text-[#F8F5F0]'
                              : 'bg-[#FDFBF7] text-[#5F5A52] hairline-all hover:text-[#141312]'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                    <div className="divide-y divide-[#141312]/10 bg-[#FDFBF7] hairline-all">
                      {visibleServices.map((service) => {
                        const checked = !selectedPackage && selectedServiceIds.includes(service.id);
                        return (
                          <button
                            key={service.id}
                            type="button"
                            onClick={() => toggleService(service.id)}
                            className={`w-full p-5 text-left flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                              checked ? 'bg-[#EFEAE1]' : 'hover:bg-[#F8F5F0]'
                            }`}
                          >
                            <div className="flex items-start gap-4">
                              <span
                                className={`mt-1 w-5 h-5 shrink-0 flex items-center justify-center border transition-colors ${
                                  checked
                                    ? 'bg-[#141312] border-[#141312] text-[#F8F5F0]'
                                    : 'border-[#141312]/30 bg-transparent'
                                }`}
                              >
                                {checked && <Check className="w-3.5 h-3.5" strokeWidth={2} />}
                              </span>
                              <div>
                                <p className="font-serif-display text-xl text-[#141312]">{service.name}</p>
                                <p className="text-xs text-[#5F5A52] mt-0.5">
                                  {service.category} · {formatDuration(service.durationMinutes)}
                                </p>
                              </div>
                            </div>
                            <span className="text-sm font-medium text-[#141312] tabular-nums shrink-0">
                              {formatINR(service.price)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* STEP 2: CHOOSE PROFESSIONAL */}
                {step === 2 && (
                  <div className="space-y-4">
                    <button
                      type="button"
                      onClick={() => setSelectedStylistId('any')}
                      className={`w-full p-6 text-left border transition-colors cursor-pointer flex items-center justify-between gap-4 ${
                        selectedStylistId === 'any'
                          ? 'bg-[#141312] text-[#F8F5F0] border-[#141312]'
                          : 'bg-[#FDFBF7] text-[#1C1A18] border-[#141312]/12 hover:border-[#B4925A]'
                      }`}
                    >
                      <div>
                        <p className="font-serif-display text-2xl">Any Available Professional</p>
                        <p className={`text-xs mt-1 ${selectedStylistId === 'any' ? 'text-[#F8F5F0]/72' : 'text-[#5F5A52]'}`}>
                          Fastest availability — we automatically match you with a free specialist.
                        </p>
                      </div>
                      {selectedStylistId === 'any' && <Check className="w-5 h-5 text-[#D1B47E] shrink-0" />}
                    </button>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      {state.stylists.map((stylist) => {
                        const selected = selectedStylistId === stylist.id;
                        return (
                          <div
                            key={stylist.id}
                            className={`border transition-colors flex flex-col justify-between ${
                              selected
                                ? 'bg-[#EFEAE1] border-[#141312]'
                                : 'bg-[#FDFBF7] border-[#141312]/12'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => setSelectedStylistId(stylist.id)}
                              className="p-5 text-left flex gap-4 items-start cursor-pointer"
                            >
                              <div className="w-16 h-20 bg-[#EFEAE1] shrink-0 overflow-hidden">
                                <MediaImage
                                  src={stylist.portrait}
                                  alt={stylist.name}
                                  objectPosition={stylist.portraitPosition}
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <p className="font-serif-display text-xl text-[#141312] truncate">{stylist.name}</p>
                                  {selected && <Check className="w-4 h-4 text-[#141312] shrink-0" />}
                                </div>
                                <p className="text-xs text-[#5F5A52] truncate">{stylist.designation}</p>
                                <p className="text-xs text-[#1C1A18] mt-2 inline-flex items-center gap-1 tabular-nums">
                                  <Star className="w-3 h-3 fill-[#B4925A] text-[#B4925A]" />
                                  {stylist.rating.toFixed(1)} · {stylist.experienceYears} yrs
                                </p>
                              </div>
                            </button>
                            <div className="px-5 pb-4 pt-2 border-t border-[#141312]/8 flex justify-between text-xs">
                              <span className="text-[#5F5A52] truncate">{stylist.workingDays.join(', ')}</span>
                              <button
                                type="button"
                                onClick={() => setPreviewStylist(stylist)}
                                className="text-[#9A7A45] hover:text-[#141312] font-medium shrink-0 ml-2 cursor-pointer"
                              >
                                Preview
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* STEP 3: DATE & TIME */}
                {step === 3 && (
                  <div className="space-y-8">
                    <div className="bg-[#FDFBF7] hairline-all p-6">
                      <div className="flex items-center justify-between mb-5">
                        <h2 className="font-serif-display text-2xl text-[#141312]">{monthLabel}</h2>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            aria-label="Previous month"
                            onClick={() => {
                              if (calMonth === 0) {
                                setCalMonth(11);
                                setCalYear((y) => y - 1);
                              } else {
                                setCalMonth((m) => m - 1);
                              }
                            }}
                            className="p-2 hover:bg-[#EFEAE1] cursor-pointer"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            aria-label="Next month"
                            onClick={() => {
                              if (calMonth === 11) {
                                setCalMonth(0);
                                setCalYear((y) => y + 1);
                              } else {
                                setCalMonth((m) => m + 1);
                              }
                            }}
                            className="p-2 hover:bg-[#EFEAE1] cursor-pointer"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-7 gap-1 text-center text-xs text-[#5F5A52] mb-2">
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                          <span key={d} className="py-1">{d}</span>
                        ))}
                      </div>
                      <div className="grid grid-cols-7 gap-1.5">
                        {calendarCells.map((iso, i) => {
                          if (!iso) return <div key={`empty-${i}`} />;
                          const isPast = iso < today;
                          const selected = iso === selectedDate;
                          const dayNum = Number(iso.split('-')[2]);
                          return (
                            <button
                              key={iso}
                              type="button"
                              disabled={isPast}
                              onClick={() => {
                                setSelectedDate(iso);
                                setSelectedTimeSlot('');
                              }}
                              className={`h-11 text-sm tabular-nums transition-colors ${
                                isPast
                                  ? 'text-[#5F5A52]/35 cursor-not-allowed'
                                  : selected
                                  ? 'bg-[#141312] text-[#F8F5F0] font-medium cursor-pointer'
                                  : 'hover:bg-[#EFEAE1] text-[#1C1A18] cursor-pointer'
                              }`}
                            >
                              {dayNum}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="bg-[#FDFBF7] hairline-all p-6 space-y-6">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-serif-display text-2xl text-[#141312]">
                          Available slots · {formatDateDisplay(selectedDate)}
                        </h3>
                        <p className="text-xs text-[#5F5A52]">
                          Live conflict checking enabled
                        </p>
                      </div>

                      {(['Morning', 'Afternoon', 'Evening'] as const).map((period) => {
                        const periodSlots = TIME_SLOTS.filter((s) => s.period === period);
                        return (
                          <div key={period} className="space-y-3">
                            <p className="text-xs font-medium text-[#5F5A52]">{period}</p>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                              {periodSlots.map((slot) => {
                                const check = isSlotUnavailable({
                                  stylistId: selectedStylistId,
                                  date: selectedDate,
                                  timeSlot: slot.value,
                                  appointments: state.appointments,
                                  blockedSlots: state.blockedSlots,
                                  stylists: state.stylists,
                                });
                                const active = selectedTimeSlot === slot.value;
                                return (
                                  <button
                                    key={slot.value}
                                    type="button"
                                    disabled={check.unavailable}
                                    onClick={() => setSelectedTimeSlot(slot.value)}
                                    title={check.reason}
                                    className={`py-3 px-2 text-xs tabular-nums border transition-colors ${
                                      check.unavailable
                                        ? 'border-[#141312]/8 bg-[#EFEAE1]/60 text-[#5F5A52]/45 line-through cursor-not-allowed'
                                        : active
                                        ? 'bg-[#141312] text-[#F8F5F0] border-[#141312] cursor-pointer'
                                        : 'border-[#141312]/15 text-[#1C1A18] hover:border-[#B4925A] cursor-pointer'
                                    }`}
                                  >
                                    {slot.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* STEP 4: CUSTOMER DETAILS */}
                {step === 4 && (
                  <div className="bg-[#FDFBF7] hairline-all p-6 sm:p-8 space-y-5">
                    <h2 className="font-serif-display text-3xl text-[#141312]">Guest details</h2>

                    <div>
                      <label htmlFor="book-name" className="block text-xs font-medium text-[#1C1A18] mb-1.5">
                        Full Name *
                      </label>
                      <input
                        id="book-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full px-4 py-3 bg-[#F8F5F0] border border-[#141312]/15 text-sm focus:border-[#B4925A] focus:outline-none"
                        placeholder="e.g. Anjali Sharma"
                      />
                      {fieldErrors.name && <p className="text-xs text-[#9E2A2B] mt-1">{fieldErrors.name}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label htmlFor="book-phone" className="block text-xs font-medium text-[#1C1A18] mb-1.5">
                          Phone Number *
                        </label>
                        <input
                          id="book-phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full px-4 py-3 bg-[#F8F5F0] border border-[#141312]/15 text-sm tabular-nums focus:border-[#B4925A] focus:outline-none"
                          placeholder="+91 98450 00000"
                        />
                        {fieldErrors.phone && <p className="text-xs text-[#9E2A2B] mt-1">{fieldErrors.phone}</p>}
                      </div>
                      <div>
                        <label htmlFor="book-email" className="block text-xs font-medium text-[#1C1A18] mb-1.5">
                          Email Address *
                        </label>
                        <input
                          id="book-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full px-4 py-3 bg-[#F8F5F0] border border-[#141312]/15 text-sm focus:border-[#B4925A] focus:outline-none"
                          placeholder="you@example.com"
                        />
                        {fieldErrors.email && <p className="text-xs text-[#9E2A2B] mt-1">{fieldErrors.email}</p>}
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-medium text-[#1C1A18] mb-2">Have you visited us before?</span>
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => setIsFirstTime(true)}
                          className={`px-4 py-2 text-xs font-medium border cursor-pointer ${
                            isFirstTime
                              ? 'bg-[#141312] text-[#F8F5F0] border-[#141312]'
                              : 'border-[#141312]/20 text-[#5F5A52]'
                          }`}
                        >
                          First-time guest
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsFirstTime(false)}
                          className={`px-4 py-2 text-xs font-medium border cursor-pointer ${
                            !isFirstTime
                              ? 'bg-[#141312] text-[#F8F5F0] border-[#141312]'
                              : 'border-[#141312]/20 text-[#5F5A52]'
                          }`}
                        >
                          Returning guest
                        </button>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="book-notes" className="block text-xs font-medium text-[#1C1A18] mb-1.5">
                        Special Instructions (Optional)
                      </label>
                      <textarea
                        id="book-notes"
                        rows={3}
                        value={specialInstructions}
                        onChange={(e) => setSpecialInstructions(e.target.value)}
                        className="w-full px-4 py-3 bg-[#F8F5F0] border border-[#141312]/15 text-sm focus:border-[#B4925A] focus:outline-none resize-none"
                        placeholder="Allergies, preferred beverage, hair texture notes..."
                      />
                    </div>
                  </div>
                )}

                {/* STEP 5: SUMMARY & PAYMENT */}
                {step === 5 && (
                  <div className="space-y-6">
                    <div className="bg-[#FDFBF7] hairline-all p-6 sm:p-8 space-y-5">
                      <h2 className="font-serif-display text-3xl text-[#141312]">Review booking details</h2>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm border-t border-[#141312]/10 pt-5">
                        <div>
                          <p className="text-xs text-[#5F5A52] mb-1">Services</p>
                          <p className="text-[#141312] font-medium">{totals.names.join(', ')}</p>
                          <p className="text-xs text-[#5F5A52] mt-1">{formatDuration(totals.durationMinutes)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-[#5F5A52] mb-1">Specialist</p>
                          <p className="text-[#141312] font-medium">
                            {selectedStylistObj ? selectedStylistObj.name : 'Any Available Professional'}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-[#5F5A52] mb-1">Date &amp; Time</p>
                          <p className="text-[#141312] font-medium tabular-nums">
                            {formatDateDisplay(selectedDate)} · {formatTimeSlotLabel(selectedTimeSlot)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-[#5F5A52] mb-1">Guest</p>
                          <p className="text-[#141312] font-medium">{fullName}</p>
                          <p className="text-xs text-[#5F5A52]">{phone} · {email}</p>
                        </div>
                      </div>
                    </div>

                    {/* Promo & Loyalty */}
                    <div className="bg-[#FDFBF7] hairline-all p-6 space-y-5">
                      <div>
                        <label htmlFor="promo-code" className="block text-xs font-medium text-[#1C1A18] mb-2">
                          Promo Code (Try SOLIS15 or WELCOME500)
                        </label>
                        <div className="flex gap-2">
                          <input
                            id="promo-code"
                            type="text"
                            value={promoInput}
                            onChange={(e) => setPromoInput(e.target.value)}
                            placeholder="Enter code"
                            className="flex-1 px-4 py-2.5 bg-[#F8F5F0] border border-[#141312]/15 text-sm uppercase font-mono focus:border-[#B4925A] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={handleApplyPromo}
                            className="px-5 py-2.5 bg-[#141312] text-[#F8F5F0] text-xs font-medium hover:bg-[#2A2623] cursor-pointer"
                          >
                            Apply
                          </button>
                        </div>
                        {promoFeedback && (
                          <p className={`text-xs mt-2 ${promoFeedback.ok ? 'text-[#2D6A4F]' : 'text-[#9E2A2B]'}`}>
                            {promoFeedback.message}
                          </p>
                        )}
                      </div>

                      {currentUser && currentUser.loyaltyPoints > 0 && (
                        <label className="flex items-center justify-between gap-4 pt-4 border-t border-[#141312]/10 cursor-pointer">
                          <div>
                            <p className="text-sm font-medium text-[#141312]">Redeem Loyalty Points</p>
                            <p className="text-xs text-[#5F5A52] tabular-nums">
                              Balance: {currentUser.loyaltyPoints} pts (up to 30% off bill)
                            </p>
                          </div>
                          <input
                            type="checkbox"
                            checked={useLoyalty}
                            onChange={(e) => setUseLoyalty(e.target.checked)}
                            className="w-4 h-4 accent-[#141312]"
                          />
                        </label>
                      )}
                    </div>

                    {/* Payment Method */}
                    <div className="bg-[#FDFBF7] hairline-all p-6 space-y-4">
                      <h3 className="font-serif-display text-2xl text-[#141312]">Payment option</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('razorpay')}
                          className={`p-4 text-left border transition-colors cursor-pointer ${
                            paymentMethod === 'razorpay'
                              ? 'border-[#141312] bg-[#EFEAE1]'
                              : 'border-[#141312]/15'
                          }`}
                        >
                          <p className="text-sm font-medium text-[#141312]">Pay Online (Razorpay)</p>
                          <p className="text-xs text-[#5F5A52] mt-1">UPI, Card, or NetBanking · Instant confirmation</p>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('cash')}
                          className={`p-4 text-left border transition-colors cursor-pointer ${
                            paymentMethod === 'cash'
                              ? 'border-[#141312] bg-[#EFEAE1]'
                              : 'border-[#141312]/15'
                          }`}
                        >
                          <p className="text-sm font-medium text-[#141312]">Pay Cash at Salon</p>
                          <p className="text-xs text-[#5F5A52] mt-1">Settle comfortably after your appointment</p>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 6: CONFIRMATION */}
                {step === 6 && confirmedBooking && (
                  <div className="max-w-3xl mx-auto bg-[#FDFBF7] hairline-all p-8 sm:p-12 space-y-8">
                    <div className="text-center space-y-3 pb-8 border-b border-[#141312]/12">
                      <div className="w-12 h-12 mx-auto bg-[#141312] text-[#D1B47E] flex items-center justify-center">
                        <Check className="w-6 h-6" strokeWidth={1.75} />
                      </div>
                      <p className="text-xs text-[#9A7A45] font-mono">Booking ID · {confirmedBooking.id}</p>
                      <h2 className="font-serif-display text-4xl text-[#141312]">
                        We look forward to welcoming you
                      </h2>
                      <p className="text-sm text-[#5F5A52]">
                        Confirmation details have been prepared for {confirmedBooking.customerEmail}.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                      <div>
                        <p className="text-xs text-[#5F5A52] mb-1">Services</p>
                        <p className="font-medium text-[#141312]">{confirmedBooking.serviceNames.join(', ')}</p>
                      </div>
                      <div>
                        <p className="text-xs text-[#5F5A52] mb-1">Assigned Specialist</p>
                        <p className="font-medium text-[#141312]">{confirmedBooking.stylistName}</p>
                      </div>
                      <div>
                        <p className="text-xs text-[#5F5A52] mb-1">Date &amp; Time</p>
                        <p className="font-medium text-[#141312] tabular-nums">
                          {formatDateDisplay(confirmedBooking.date)} at {formatTimeSlotLabel(confirmedBooking.timeSlot)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#5F5A52] mb-1">Total &amp; Payment</p>
                        <p className="font-medium text-[#141312] tabular-nums">
                          {formatINR(confirmedBooking.totalAmount)} ·{' '}
                          {confirmedBooking.paymentStatus === 'paid' ? 'Paid Online (Razorpay)' : 'Pay at Salon'}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3 pt-4">
                      <button
                        type="button"
                        onClick={() => downloadICS(confirmedBooking)}
                        className="inline-flex items-center gap-2 px-5 py-3 bg-[#141312] text-[#F8F5F0] text-xs font-medium hover:bg-[#2A2623] cursor-pointer"
                      >
                        <CalendarIcon className="w-4 h-4" strokeWidth={1.5} />
                        Add to Calendar
                      </button>
                      <a
                        href={buildWhatsAppBookingUrl(confirmedBooking)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-3 border border-[#141312]/25 text-[#141312] text-xs font-medium hover:border-[#141312]"
                      >
                        <MessageCircle className="w-4 h-4" strokeWidth={1.5} />
                        WhatsApp Reminder
                      </a>
                      <button
                        type="button"
                        onClick={() => onNavigate('account')}
                        className="px-5 py-3 border border-[#141312]/25 text-[#141312] text-xs font-medium hover:border-[#B4925A] cursor-pointer"
                      >
                        View in My Account
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Step Controls */}
            {step < 6 && (
              <div className="mt-8 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setStep((prev) => Math.max(1, prev - 1))}
                  disabled={step === 1}
                  className="inline-flex items-center gap-2 px-5 py-3 border border-[#141312]/20 text-sm text-[#141312] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
                  Back
                </button>

                {step < 5 ? (
                  <button
                    type="button"
                    onClick={goNext}
                    className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#141312] text-[#F8F5F0] text-sm font-medium hover:bg-[#B4925A] hover:text-[#141312] transition-colors cursor-pointer"
                  >
                    Continue
                    <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleConfirmClick}
                    className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#141312] text-[#F8F5F0] text-sm font-medium hover:bg-[#B4925A] hover:text-[#141312] transition-colors cursor-pointer"
                  >
                    {paymentMethod === 'razorpay'
                      ? `Pay ${formatINR(finalTotal)} & Confirm`
                      : 'Confirm Appointment'}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Sticky Live Summary Sidebar */}
          {step < 6 && (
            <aside className="lg:col-span-4 bg-[#FDFBF7] hairline-all p-6 space-y-5 lg:sticky lg:top-24">
              <h2 className="font-serif-display text-2xl text-[#141312]">Booking Summary</h2>

              <div className="space-y-2 text-sm border-b border-[#141312]/10 pb-4">
                {totals.names.length === 0 ? (
                  <p className="text-[#5F5A52]">Select one or more services to begin.</p>
                ) : (
                  totals.names.map((name) => (
                    <div key={name} className="flex justify-between gap-2 text-[#1C1A18]">
                      <span>{name}</span>
                    </div>
                  ))
                )}
                {totals.durationMinutes > 0 && (
                  <p className="text-xs text-[#5F5A52] pt-1">
                    Estimated duration · {formatDuration(totals.durationMinutes)}
                  </p>
                )}
              </div>

              <div className="space-y-1.5 text-xs text-[#5F5A52] border-b border-[#141312]/10 pb-4">
                <p>Stylist: <span className="text-[#141312]">{selectedStylistObj ? selectedStylistObj.name : 'Any Available'}</span></p>
                {selectedTimeSlot && (
                  <p className="tabular-nums">
                    Slot: <span className="text-[#141312]">{formatDateDisplay(selectedDate)} · {formatTimeSlotLabel(selectedTimeSlot)}</span>
                  </p>
                )}
              </div>

              <div className="space-y-2 text-sm tabular-nums">
                <div className="flex justify-between text-[#5F5A52]">
                  <span>Subtotal</span>
                  <span>{formatINR(totals.subtotal)}</span>
                </div>
                {promoResult.valid && (
                  <div className="flex justify-between text-[#2D6A4F]">
                    <span>Promo ({promoResult.promo?.code})</span>
                    <span>−{formatINR(promoResult.discount)}</span>
                  </div>
                )}
                {loyaltyCalc.discount > 0 && (
                  <div className="flex justify-between text-[#2D6A4F]">
                    <span>Loyalty ({loyaltyCalc.pointsApplied} pts)</span>
                    <span>−{formatINR(loyaltyCalc.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-medium text-[#141312] pt-3 border-t border-[#141312]/10">
                  <span>Estimated Total</span>
                  <span>{formatINR(finalTotal)}</span>
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>

      {/* Stylist Quick Preview Modal */}
      {previewStylist && (
        <div
          className="fixed inset-0 z-50 bg-[#141312]/60 flex items-center justify-center p-5"
          role="dialog"
          aria-modal="true"
          aria-label={previewStylist.name}
          onClick={() => setPreviewStylist(null)}
        >
          <div
            className="bg-[#FDFBF7] max-w-lg w-full p-6 sm:p-8 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#9A7A45]">{previewStylist.designation}</p>
                <h3 className="font-serif-display text-3xl text-[#141312]">{previewStylist.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewStylist(null)}
                aria-label="Close stylist preview"
                className="p-1 text-[#5F5A52] hover:text-[#141312] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-[#5F5A52] leading-relaxed">{previewStylist.bio}</p>
            <p className="text-xs text-[#1C1A18]">Specialization: {previewStylist.specialization}</p>
            <p className="text-xs text-[#5F5A52]">Available: {previewStylist.workingDays.join(', ')}</p>
            <button
              type="button"
              onClick={() => {
                setSelectedStylistId(previewStylist.id);
                setPreviewStylist(null);
              }}
              className="w-full py-3 bg-[#141312] text-[#F8F5F0] text-sm font-medium cursor-pointer"
            >
              Select {previewStylist.name}
            </button>
          </div>
        </div>
      )}

      {/* Razorpay Checkout Simulation Modal */}
      {razorpayModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#141312]/65 flex items-center justify-center p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Razorpay secure checkout"
        >
          <div className="bg-[#FDFBF7] max-w-md w-full overflow-hidden shadow-2xl">
            <div className="bg-[#141312] text-[#F8F5F0] p-6 flex items-center justify-between">
              <div>
                <p className="text-xs text-[#D1B47E]">Razorpay Checkout (Demo Mode)</p>
                <p className="font-serif-display text-2xl mt-0.5">Atelier Solis</p>
              </div>
              <button
                type="button"
                onClick={() => setRazorpayModalOpen(false)}
                aria-label="Cancel payment"
                className="text-[#F8F5F0]/70 hover:text-[#F8F5F0] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div className="flex justify-between items-baseline pb-4 border-b border-[#141312]/10">
                <span className="text-xs text-[#5F5A52]">Amount Payable</span>
                <span className="font-serif-display text-3xl text-[#141312] tabular-nums">
                  {formatINR(finalTotal)}
                </span>
              </div>
              <div className="space-y-2.5 text-sm">
                <p className="text-xs text-[#5F5A52]">Choose payment instrument (simulated client-side):</p>
                <button
                  type="button"
                  onClick={() => finalizeBooking('razorpay', `pay_UPI${Date.now().toString().slice(-6)}`)}
                  className="w-full py-3 px-4 border border-[#141312]/20 text-left hover:bg-[#EFEAE1] transition-colors cursor-pointer"
                >
                  UPI (Google Pay / PhonePe / Paytm)
                </button>
                <button
                  type="button"
                  onClick={() => finalizeBooking('razorpay', `pay_CARD${Date.now().toString().slice(-6)}`)}
                  className="w-full py-3 px-4 border border-[#141312]/20 text-left hover:bg-[#EFEAE1] transition-colors cursor-pointer"
                >
                  Debit / Credit Card
                </button>
              </div>
              <p className="text-[11px] text-[#5F5A52]">
                No real charge occurs. This browser-only checkout simulates Razorpay confirmation for preview purposes.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
