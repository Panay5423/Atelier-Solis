import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCalendarICS,
  calculateEarnedPoints,
  calculateLoyaltyDiscount,
  calculateSelectionTotals,
  computeDashboardMetrics,
  evaluatePromoCode,
  formatDuration,
  getTodayISO,
  isSlotUnavailable,
  resolveAvailableStylist,
  validateCustomerDetails,
} from './bookingLogic';
import type { Appointment, BlockedSlot, PromoCode, ServiceItem, Stylist } from '../types/salon';

const mockServices: ServiceItem[] = [
  {
    id: 's1',
    name: 'Signature Cut',
    category: 'Hair Services',
    description: 'Cut and blowdry',
    price: 1800,
    durationMinutes: 60,
    image: '',
  },
  {
    id: 's2',
    name: 'Hydra Facial',
    category: 'Skin & Facial',
    description: 'Clinical glow',
    price: 4500,
    durationMinutes: 75,
    image: '',
  },
];

const mockPromos: PromoCode[] = [
  { code: 'SOLIS15', label: '15% Off', discountType: 'percent', value: 15, minOrder: 2000, active: true },
  { code: 'WELCOME500', label: 'Flat ₹500', discountType: 'fixed', value: 500, minOrder: 1500, active: true },
  { code: 'EXPIRED', label: 'Old', discountType: 'percent', value: 50, minOrder: 0, active: false },
];

const mockStylists: Stylist[] = [
  {
    id: 'st1',
    name: 'Elena Kapoor',
    designation: 'Creative Director',
    specialization: 'Hair',
    categories: ['Hair Services'],
    experienceYears: 10,
    bio: '',
    philosophy: '',
    rating: 4.9,
    reviewCount: 40,
    workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    portrait: '',
    languages: ['English'],
    certifications: [],
    portfolio: [],
    reviews: [],
    available: true,
  },
  {
    id: 'st2',
    name: 'Arjun Mehta',
    designation: 'Grooming Specialist',
    specialization: 'Grooming',
    categories: ['Grooming'],
    experienceYears: 7,
    bio: '',
    philosophy: '',
    rating: 4.8,
    reviewCount: 25,
    workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    portrait: '',
    languages: ['English'],
    certifications: [],
    portfolio: [],
    reviews: [],
    available: true,
  },
];

const makeBooking = (overrides: Partial<Appointment>): Appointment => ({
  id: 'AS-2026-1001',
  customerName: 'Test Guest',
  customerPhone: '9876543210',
  customerEmail: 'guest@example.com',
  isFirstTime: true,
  specialInstructions: '',
  serviceIds: ['s1'],
  serviceNames: ['Signature Cut'],
  stylistId: 'st1',
  stylistName: 'Elena Kapoor',
  date: '2026-12-28', // Monday
  timeSlot: '11:30',
  durationMinutes: 60,
  subtotal: 1800,
  discountAmount: 0,
  loyaltyPointsUsed: 0,
  loyaltyDiscount: 0,
  totalAmount: 1800,
  paymentMethod: 'cash',
  paymentStatus: 'pay_at_salon',
  status: 'confirmed',
  createdAt: '2026-12-20T10:00:00.000Z',
  ...overrides,
});

test('calculateSelectionTotals sums multiple services accurately', () => {
  const result = calculateSelectionTotals(mockServices, ['s1', 's2']);
  assert.equal(result.subtotal, 6300);
  assert.equal(result.durationMinutes, 135);
  assert.deepEqual(result.names, ['Signature Cut', 'Hydra Facial']);
});

test('evaluatePromoCode enforces minOrder, active status, and percentage math', () => {
  assert.equal(evaluatePromoCode('solis15', 4000, mockPromos).discount, 600);
  assert.equal(evaluatePromoCode('SOLIS15', 1000, mockPromos).valid, false);
  assert.equal(evaluatePromoCode('EXPIRED', 5000, mockPromos).valid, false);
  assert.equal(evaluatePromoCode('WELCOME500', 2000, mockPromos).discount, 500);
});

test('loyalty points calculation caps redemption at 30% and earns 5%', () => {
  assert.deepEqual(calculateLoyaltyDiscount(2000, 3000), { pointsApplied: 900, discount: 900 });
  assert.deepEqual(calculateLoyaltyDiscount(200, 3000), { pointsApplied: 200, discount: 200 });
  assert.equal(calculateEarnedPoints(4000), 200);
});

test('isSlotUnavailable prevents double booking and respects blocked slots', () => {
  const appointments = [makeBooking({ stylistId: 'st1', date: '2026-12-28', timeSlot: '11:30' })];
  const blocked: BlockedSlot[] = [{ id: 'b1', stylistId: 'st2', date: '2026-12-28', timeSlot: '11:30', reason: 'Lunch' }];

  assert.equal(
    isSlotUnavailable({ stylistId: 'st1', date: '2026-12-28', timeSlot: '11:30', appointments, blockedSlots: blocked, stylists: mockStylists }).unavailable,
    true
  );
  // Cancelled booking should free the slot
  assert.equal(
    isSlotUnavailable({
      stylistId: 'st1',
      date: '2026-12-28',
      timeSlot: '11:30',
      appointments: [makeBooking({ status: 'cancelled' })],
      blockedSlots: [],
      stylists: mockStylists,
    }).unavailable,
    false
  );
  // 'any' should be unavailable when both stylists are busy/blocked
  assert.equal(
    isSlotUnavailable({ stylistId: 'any', date: '2026-12-28', timeSlot: '11:30', appointments, blockedSlots: blocked, stylists: mockStylists }).unavailable,
    true
  );
  // 'any' resolves free stylist when only st1 is booked
  const resolved = resolveAvailableStylist({
    stylistId: 'any',
    date: '2026-12-28',
    timeSlot: '11:30',
    appointments,
    blockedSlots: [],
    stylists: mockStylists,
  });
  assert.equal(resolved?.id, 'st2');
});

test('validateCustomerDetails rejects invalid email and phone', () => {
  assert.equal(validateCustomerDetails({ name: 'A', phone: '123', email: 'bad' }).valid, false);
  assert.equal(validateCustomerDetails({ name: 'Maya Lin', phone: '+91 9876543210', email: 'maya@solis.in' }).valid, true);
});

test('buildCalendarICS produces valid VEVENT string and computeDashboardMetrics excludes cancelled revenue', () => {
  const today = getTodayISO();
  const appts = [
    makeBooking({ id: 'AS-1', date: today, totalAmount: 3000, status: 'confirmed' }),
    makeBooking({ id: 'AS-2', date: today, totalAmount: 2000, status: 'cancelled' }),
  ];
  const ics = buildCalendarICS(appts[0]);
  assert.match(ics, /BEGIN:VCALENDAR/);
  assert.match(ics, /UID:AS-1@ateliersolis.in/);

  const metrics = computeDashboardMetrics(appts);
  assert.equal(metrics.totalRevenue, 3000);
  assert.equal(metrics.todayBookingsCount, 1);
  assert.equal(formatDuration(90), '1 hr 30 min');
});
