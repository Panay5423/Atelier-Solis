import type {
  Appointment,
  BlockedSlot,
  PromoCode,
  SalonPackage,
  ServiceItem,
  Stylist,
} from '../types/salon';

export const TIME_SLOTS: { value: string; label: string; period: 'Morning' | 'Afternoon' | 'Evening' }[] = [
  { value: '09:30', label: '09:30 AM', period: 'Morning' },
  { value: '10:30', label: '10:30 AM', period: 'Morning' },
  { value: '11:30', label: '11:30 AM', period: 'Morning' },
  { value: '12:30', label: '12:30 PM', period: 'Afternoon' },
  { value: '14:00', label: '02:00 PM', period: 'Afternoon' },
  { value: '15:00', label: '03:00 PM', period: 'Afternoon' },
  { value: '16:00', label: '04:00 PM', period: 'Afternoon' },
  { value: '17:30', label: '05:30 PM', period: 'Evening' },
  { value: '18:30', label: '06:30 PM', period: 'Evening' },
  { value: '19:30', label: '07:30 PM', period: 'Evening' },
];

const WEEKDAY_MAP = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.max(0, Math.round(amount)));
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hrs = Math.floor(minutes / 60);
  const rem = minutes % 60;
  return rem === 0 ? `${hrs} hr` : `${hrs} hr ${rem} min`;
}

export function getWeekdayShort(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return '';
  const dt = new Date(y, m - 1, d);
  return WEEKDAY_MAP[dt.getDay()];
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDateDisplay(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(y, m - 1, d));
}

export function formatTimeSlotLabel(timeValue: string): string {
  const match = TIME_SLOTS.find((slot) => slot.value === timeValue);
  return match ? match.label : timeValue;
}

export function calculateSelectionTotals(
  services: ServiceItem[],
  selectedServiceIds: string[],
  selectedPackage?: SalonPackage | null
): { subtotal: number; durationMinutes: number; names: string[] } {
  if (selectedPackage) {
    return {
      subtotal: selectedPackage.price,
      durationMinutes: Math.max(
        60,
        services
          .filter((s) => selectedPackage.includedServiceIds.includes(s.id))
          .reduce((sum, s) => sum + s.durationMinutes, 0) || 120
      ),
      names: [selectedPackage.name],
    };
  }
  const chosen = services.filter((s) => selectedServiceIds.includes(s.id));
  return {
    subtotal: chosen.reduce((sum, s) => sum + s.price, 0),
    durationMinutes: chosen.reduce((sum, s) => sum + s.durationMinutes, 0),
    names: chosen.map((s) => s.name),
  };
}

export function evaluatePromoCode(
  codeInput: string,
  subtotal: number,
  promoCodes: PromoCode[]
): { valid: boolean; discount: number; promo?: PromoCode; message: string } {
  const normalized = codeInput.trim().toUpperCase();
  if (!normalized) {
    return { valid: false, discount: 0, message: 'Enter a promo code to apply.' };
  }
  const promo = promoCodes.find((p) => p.code.toUpperCase() === normalized && p.active);
  if (!promo) {
    return { valid: false, discount: 0, message: 'This promo code is invalid or expired.' };
  }
  if (subtotal < promo.minOrder) {
    return {
      valid: false,
      discount: 0,
      message: `Minimum booking of ${formatINR(promo.minOrder)} required for ${promo.code}.`,
    };
  }
  const rawDiscount =
    promo.discountType === 'percent' ? Math.round((subtotal * promo.value) / 100) : promo.value;
  const discount = Math.min(rawDiscount, subtotal);
  return {
    valid: true,
    discount,
    promo,
    message: `${promo.code} applied — you save ${formatINR(discount)}.`,
  };
}

export function calculateLoyaltyDiscount(pointsToUse: number, maxApplicable: number): {
  pointsApplied: number;
  discount: number;
} {
  // 1 loyalty point = ₹1 discount, capped at 30% of subtotal after promo
  const cap = Math.floor(Math.max(0, maxApplicable) * 0.3);
  const safePoints = Math.max(0, Math.min(Math.floor(pointsToUse), cap));
  return { pointsApplied: safePoints, discount: safePoints };
}

export function calculateEarnedPoints(totalAmount: number): number {
  // Earn 5% back as loyalty points
  return Math.max(0, Math.floor(totalAmount * 0.05));
}

export function isSlotUnavailable(params: {
  stylistId: string;
  date: string;
  timeSlot: string;
  appointments: Appointment[];
  blockedSlots: BlockedSlot[];
  stylists: Stylist[];
  ignoreAppointmentId?: string;
}): { unavailable: boolean; reason?: string } {
  const { stylistId, date, timeSlot, appointments, blockedSlots, stylists, ignoreAppointmentId } = params;
  const weekday = getWeekdayShort(date);

  const globalBlocked = blockedSlots.some(
    (b) => b.stylistId === 'all' && b.date === date && b.timeSlot === timeSlot
  );
  if (globalBlocked) {
    return { unavailable: true, reason: 'Studio closed for private session' };
  }

  const activeBookingsAtSlot = appointments.filter(
    (a) =>
      a.id !== ignoreAppointmentId &&
      a.date === date &&
      a.timeSlot === timeSlot &&
      a.status !== 'cancelled' &&
      a.status !== 'rejected'
  );

  if (stylistId === 'any') {
    const eligibleStylists = stylists.filter(
      (s) => s.available && s.workingDays.includes(weekday)
    );
    if (eligibleStylists.length === 0) {
      return { unavailable: true, reason: 'No specialists scheduled' };
    }
    const availableCount = eligibleStylists.filter((s) => {
      const blocked = blockedSlots.some(
        (b) => b.stylistId === s.id && b.date === date && b.timeSlot === timeSlot
      );
      const booked = activeBookingsAtSlot.some((a) => a.stylistId === s.id);
      return !blocked && !booked;
    }).length;
    if (availableCount === 0) {
      return { unavailable: true, reason: 'Fully booked' };
    }
    return { unavailable: false };
  }

  const stylist = stylists.find((s) => s.id === stylistId);
  if (!stylist || !stylist.available || !stylist.workingDays.includes(weekday)) {
    return { unavailable: true, reason: 'Specialist off duty' };
  }

  const isBlocked = blockedSlots.some(
    (b) => b.stylistId === stylistId && b.date === date && b.timeSlot === timeSlot
  );
  if (isBlocked) {
    return { unavailable: true, reason: 'Blocked' };
  }

  const isBooked = activeBookingsAtSlot.some((a) => a.stylistId === stylistId);
  if (isBooked) {
    return { unavailable: true, reason: 'Booked' };
  }

  return { unavailable: false };
}

export function resolveAvailableStylist(params: {
  stylistId: string;
  date: string;
  timeSlot: string;
  appointments: Appointment[];
  blockedSlots: BlockedSlot[];
  stylists: Stylist[];
}): Stylist | null {
  const { stylistId, date, timeSlot, appointments, blockedSlots, stylists } = params;
  if (stylistId !== 'any') {
    const check = isSlotUnavailable({
      stylistId,
      date,
      timeSlot,
      appointments,
      blockedSlots,
      stylists,
    });
    if (check.unavailable) return null;
    return stylists.find((s) => s.id === stylistId) ?? null;
  }

  const weekday = getWeekdayShort(date);
  for (const s of stylists) {
    if (!s.available || !s.workingDays.includes(weekday)) continue;
    const check = isSlotUnavailable({
      stylistId: s.id,
      date,
      timeSlot,
      appointments,
      blockedSlots,
      stylists,
    });
    if (!check.unavailable) return s;
  }
  return null;
}

export function generateBookingId(existingCount: number): string {
  const year = new Date().getFullYear();
  const serial = String(1000 + existingCount + 1).padStart(4, '0');
  const suffix = Math.floor(10 + Math.random() * 89);
  return `AS-${year}-${serial}${suffix}`;
}

export function validateCustomerDetails(input: {
  name: string;
  phone: string;
  email: string;
}): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  if (!input.name.trim() || input.name.trim().length < 2) {
    errors.name = 'Please enter your full name.';
  }
  const digits = input.phone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) {
    errors.phone = 'Enter a valid 10-digit phone number.';
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(input.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function buildCalendarICS(appointment: Appointment): string {
  const [y, m, d] = appointment.date.split('-');
  const [hh, mm] = appointment.timeSlot.split(':').map(Number);
  const start = new Date(Number(y), Number(m) - 1, Number(d), hh, mm);
  const end = new Date(start.getTime() + appointment.durationMinutes * 60000);

  const fmt = (dt: Date) =>
    `${dt.getFullYear()}${String(dt.getMonth() + 1).padStart(2, '0')}${String(dt.getDate()).padStart(2, '0')}T${String(dt.getHours()).padStart(2, '0')}${String(dt.getMinutes()).padStart(2, '0')}00`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Atelier Solis//Salon Booking//EN',
    'BEGIN:VEVENT',
    `UID:${appointment.id}@ateliersolis.in`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:Atelier Solis — ${appointment.serviceNames.join(', ')}`,
    `DESCRIPTION:Booking ID: ${appointment.id}\\nSpecialist: ${appointment.stylistName}\\nTotal: ${formatINR(appointment.totalAmount)}`,
    'LOCATION:418 12th Main Road, Indiranagar, Bengaluru 560038',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.join('\r\n');
}

export function buildWhatsAppBookingUrl(appointment: Appointment): string {
  const msg = encodeURIComponent(
    `Hello Atelier Solis! I just booked an appointment.\nBooking ID: ${appointment.id}\nServices: ${appointment.serviceNames.join(', ')}\nSpecialist: ${appointment.stylistName}\nDate: ${formatDateDisplay(appointment.date)} at ${formatTimeSlotLabel(appointment.timeSlot)}\nName: ${appointment.customerName}`
  );
  return `https://wa.me/919845012345?text=${msg}`;
}

export function computeDashboardMetrics(appointments: Appointment[]) {
  const today = getTodayISO();
  const active = appointments.filter((a) => a.status !== 'cancelled' && a.status !== 'rejected');
  const todayBookings = active.filter((a) => a.date === today);
  const confirmed = appointments.filter((a) => a.status === 'confirmed');
  const pending = appointments.filter((a) => a.status === 'pending');
  const totalRevenue = active.reduce((sum, a) => sum + a.totalAmount, 0);
  const paidRevenue = active
    .filter((a) => a.paymentStatus === 'paid' || a.status === 'completed')
    .reduce((sum, a) => sum + a.totalAmount, 0);

  return {
    totalAppointments: appointments.length,
    todayBookingsCount: todayBookings.length,
    confirmedCount: confirmed.length,
    pendingCount: pending.length,
    totalRevenue,
    paidRevenue,
  };
}
