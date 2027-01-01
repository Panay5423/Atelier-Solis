import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { buildInitialStore } from '../data/seedData';
import type {
  Appointment,
  AppointmentStatus,
  BlockedSlot,
  ContactMessage,
  PromoCode,
  SalonPackage,
  SalonStoreState,
  ServiceItem,
  Stylist,
  UserProfile,
} from '../types/salon';
import { calculateEarnedPoints, generateBookingId, isSlotUnavailable } from '../utils/bookingLogic';

const STORAGE_KEY = 'atelier_solis_store_v1';

interface SalonContextValue {
  state: SalonStoreState;
  currentUser: UserProfile | null;
  toast: { message: string; type: 'success' | 'error' } | null;
  showToast: (message: string, type?: 'success' | 'error') => void;
  clearToast: () => void;

  // Auth
  login: (email: string, password: string) => { ok: boolean; error?: string; user?: UserProfile };
  signup: (input: { name: string; email: string; phone: string; password: string }) => {
    ok: boolean;
    error?: string;
    user?: UserProfile;
  };
  logout: () => void;
  updateProfile: (updates: { name: string; phone: string; email: string }) => void;
  toggleFavoriteStylist: (stylistId: string) => void;

  // Appointments
  createAppointment: (
    data: Omit<Appointment, 'id' | 'createdAt' | 'status'>
  ) => { ok: boolean; appointment?: Appointment; error?: string };
  updateAppointmentStatus: (id: string, status: AppointmentStatus) => void;
  rescheduleAppointment: (
    id: string,
    newDate: string,
    newTimeSlot: string
  ) => { ok: boolean; error?: string };
  submitAppointmentReview: (id: string, rating: number, comment: string) => void;

  // Services CRUD
  upsertService: (service: ServiceItem) => void;
  deleteService: (id: string) => void;

  // Stylists CRUD & Schedules
  upsertStylist: (stylist: Stylist) => void;
  deleteStylist: (id: string) => void;
  addBlockedSlot: (slot: Omit<BlockedSlot, 'id'>) => void;
  removeBlockedSlot: (id: string) => void;

  // Packages & Promos CRUD
  upsertPackage: (pkg: SalonPackage) => void;
  deletePackage: (id: string) => void;
  upsertPromo: (promo: PromoCode) => void;
  deletePromo: (code: string) => void;

  // Contact
  submitContactMessage: (msg: Omit<ContactMessage, 'id' | 'createdAt'>) => void;
}

const SalonContext = createContext<SalonContextValue | null>(null);

function loadPersistedState(): SalonStoreState {
  if (typeof window === 'undefined') return buildInitialStore();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildInitialStore();
    const parsed = JSON.parse(raw) as Partial<SalonStoreState>;
    const seed = buildInitialStore();
    return {
      services: Array.isArray(parsed.services) && parsed.services.length > 0 ? parsed.services : seed.services,
      stylists: Array.isArray(parsed.stylists) && parsed.stylists.length > 0 ? parsed.stylists : seed.stylists,
      packages: Array.isArray(parsed.packages) && parsed.packages.length > 0 ? parsed.packages : seed.packages,
      promoCodes: Array.isArray(parsed.promoCodes) ? parsed.promoCodes : seed.promoCodes,
      appointments: Array.isArray(parsed.appointments) ? parsed.appointments : seed.appointments,
      blockedSlots: Array.isArray(parsed.blockedSlots) ? parsed.blockedSlots : seed.blockedSlots,
      gallery: Array.isArray(parsed.gallery) && parsed.gallery.length > 0 ? parsed.gallery : seed.gallery,
      testimonials: Array.isArray(parsed.testimonials) ? parsed.testimonials : seed.testimonials,
      users: Array.isArray(parsed.users) && parsed.users.length > 0 ? parsed.users : seed.users,
      contactMessages: Array.isArray(parsed.contactMessages) ? parsed.contactMessages : seed.contactMessages,
      currentUserId: typeof parsed.currentUserId === 'string' ? parsed.currentUserId : null,
    };
  } catch {
    return buildInitialStore();
  }
}

export function SalonProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SalonStoreState>(() => loadPersistedState());
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota exceeded; ignore silently
    }
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
  };

  const clearToast = () => setToast(null);

  const currentUser = state.users.find((u) => u.id === state.currentUserId) ?? null;

  const login = (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const user = state.users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!user || user.password !== password) {
      return { ok: false, error: 'Invalid email or password. Try the demo sign-in options below.' };
    }
    setState((prev) => ({ ...prev, currentUserId: user.id }));
    showToast(`Welcome back, ${user.name}.`);
    return { ok: true, user };
  };

  const signup = (input: { name: string; email: string; phone: string; password: string }) => {
    const cleanEmail = input.email.trim().toLowerCase();
    if (!input.name.trim() || !cleanEmail || input.password.length < 6) {
      return { ok: false, error: 'Please complete all fields (password min. 6 characters).' };
    }
    if (state.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const newUser: UserProfile = {
      id: `user-${Date.now()}`,
      name: input.name.trim(),
      email: cleanEmail,
      phone: input.phone.trim(),
      role: 'customer',
      password: input.password,
      loyaltyPoints: 250, // Welcome bonus points
      membershipTier: 'Solis Silver',
      favoriteStylistIds: [],
      joinedAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      currentUserId: newUser.id,
    }));
    showToast('Account created with 250 welcome loyalty points.');
    return { ok: true, user: newUser };
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    showToast('Signed out.');
  };

  const updateProfile = (updates: { name: string; phone: string; email: string }) => {
    if (!state.currentUserId) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === prev.currentUserId
          ? { ...u, name: updates.name.trim(), phone: updates.phone.trim(), email: updates.email.trim() }
          : u
      ),
    }));
    showToast('Profile updated.');
  };

  const toggleFavoriteStylist = (stylistId: string) => {
    if (!state.currentUserId) {
      showToast('Sign in to save favorite stylists.', 'error');
      return;
    }
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id !== prev.currentUserId) return u;
        const exists = u.favoriteStylistIds.includes(stylistId);
        return {
          ...u,
          favoriteStylistIds: exists
            ? u.favoriteStylistIds.filter((id) => id !== stylistId)
            : [...u.favoriteStylistIds, stylistId],
        };
      }),
    }));
  };

  const createAppointment = (data: Omit<Appointment, 'id' | 'createdAt' | 'status'>) => {
    const check = isSlotUnavailable({
      stylistId: data.stylistId,
      date: data.date,
      timeSlot: data.timeSlot,
      appointments: state.appointments,
      blockedSlots: state.blockedSlots,
      stylists: state.stylists,
    });
    if (check.unavailable) {
      return {
        ok: false,
        error: `Selected time slot is no longer available (${check.reason}). Please choose another time.`,
      };
    }
    const newBooking: Appointment = {
      ...data,
      id: generateBookingId(state.appointments.length),
      status: data.paymentMethod === 'razorpay' ? 'confirmed' : 'pending',
      createdAt: new Date().toISOString(),
    };
    const earned = calculateEarnedPoints(newBooking.totalAmount);

    setState((prev) => {
      const updatedUsers = prev.users.map((u) => {
        if (newBooking.userId && u.id === newBooking.userId) {
          return {
            ...u,
            loyaltyPoints: Math.max(0, u.loyaltyPoints - newBooking.loyaltyPointsUsed + earned),
          };
        }
        return u;
      });
      return {
        ...prev,
        appointments: [newBooking, ...prev.appointments],
        users: updatedUsers,
      };
    });

    showToast(`Appointment ${newBooking.id} confirmed.`);
    return { ok: true, appointment: newBooking };
  };

  const updateAppointmentStatus = (id: string, status: AppointmentStatus) => {
    setState((prev) => ({
      ...prev,
      appointments: prev.appointments.map((a) =>
        a.id === id
          ? {
              ...a,
              status,
              paymentStatus:
                status === 'completed'
                  ? 'paid'
                  : status === 'cancelled' && a.paymentStatus === 'paid'
                  ? 'refunded'
                  : a.paymentStatus,
            }
          : a
      ),
    }));
    showToast(`Appointment updated to ${status}.`);
  };

  const rescheduleAppointment = (id: string, newDate: string, newTimeSlot: string) => {
    const target = state.appointments.find((a) => a.id === id);
    if (!target) return { ok: false, error: 'Appointment not found.' };
    const check = isSlotUnavailable({
      stylistId: target.stylistId,
      date: newDate,
      timeSlot: newTimeSlot,
      appointments: state.appointments,
      blockedSlots: state.blockedSlots,
      stylists: state.stylists,
      ignoreAppointmentId: id,
    });
    if (check.unavailable) {
      return { ok: false, error: `That time is unavailable (${check.reason}).` };
    }
    setState((prev) => ({
      ...prev,
      appointments: prev.appointments.map((a) =>
        a.id === id ? { ...a, date: newDate, timeSlot: newTimeSlot, status: 'confirmed' } : a
      ),
    }));
    showToast(`Appointment ${id} rescheduled.`);
    return { ok: true };
  };

  const submitAppointmentReview = (id: string, rating: number, comment: string) => {
    const appt = state.appointments.find((a) => a.id === id);
    if (!appt) return;
    setState((prev) => ({
      ...prev,
      appointments: prev.appointments.map((a) =>
        a.id === id ? { ...a, reviewed: true, rating, reviewComment: comment } : a
      ),
      testimonials: [
        {
          id: `rev-${Date.now()}`,
          customerName: appt.customerName,
          service: appt.serviceNames.join(', '),
          stylistName: appt.stylistName,
          rating,
          comment,
          date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
        },
        ...prev.testimonials,
      ],
      stylists: prev.stylists.map((s) => {
        if (s.id !== appt.stylistId) return s;
        const newCount = s.reviewCount + 1;
        const newRating = Math.round(((s.rating * s.reviewCount + rating) / newCount) * 10) / 10;
        return {
          ...s,
          rating: newRating,
          reviewCount: newCount,
          reviews: [
            {
              id: `sr-${Date.now()}`,
              customerName: appt.customerName,
              rating,
              date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
              comment,
              service: appt.serviceNames[0] || 'Salon Ritual',
            },
            ...s.reviews,
          ],
        };
      }),
    }));
    showToast('Thank you for sharing your review.');
  };

  const upsertService = (service: ServiceItem) => {
    setState((prev) => {
      const exists = prev.services.some((s) => s.id === service.id);
      return {
        ...prev,
        services: exists
          ? prev.services.map((s) => (s.id === service.id ? service : s))
          : [service, ...prev.services],
      };
    });
    showToast(`Saved "${service.name}".`);
  };

  const deleteService = (id: string) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.filter((s) => s.id !== id),
    }));
    showToast('Service removed.');
  };

  const upsertStylist = (stylist: Stylist) => {
    setState((prev) => {
      const exists = prev.stylists.some((s) => s.id === stylist.id);
      return {
        ...prev,
        stylists: exists
          ? prev.stylists.map((s) => (s.id === stylist.id ? stylist : s))
          : [...prev.stylists, stylist],
      };
    });
    showToast(`Saved profile for ${stylist.name}.`);
  };

  const deleteStylist = (id: string) => {
    setState((prev) => ({
      ...prev,
      stylists: prev.stylists.filter((s) => s.id !== id),
    }));
    showToast('Stylist removed.');
  };

  const addBlockedSlot = (slot: Omit<BlockedSlot, 'id'>) => {
    setState((prev) => ({
      ...prev,
      blockedSlots: [{ ...slot, id: `blk-${Date.now()}` }, ...prev.blockedSlots],
    }));
    showToast('Time slot blocked.');
  };

  const removeBlockedSlot = (id: string) => {
    setState((prev) => ({
      ...prev,
      blockedSlots: prev.blockedSlots.filter((b) => b.id !== id),
    }));
    showToast('Time slot reopened.');
  };

  const upsertPackage = (pkg: SalonPackage) => {
    setState((prev) => {
      const exists = prev.packages.some((p) => p.id === pkg.id);
      return {
        ...prev,
        packages: exists
          ? prev.packages.map((p) => (p.id === pkg.id ? pkg : p))
          : [...prev.packages, pkg],
      };
    });
    showToast(`Saved package "${pkg.name}".`);
  };

  const deletePackage = (id: string) => {
    setState((prev) => ({
      ...prev,
      packages: prev.packages.filter((p) => p.id !== id),
    }));
    showToast('Package removed.');
  };

  const upsertPromo = (promo: PromoCode) => {
    setState((prev) => {
      const codeUpper = promo.code.trim().toUpperCase();
      const exists = prev.promoCodes.some((p) => p.code.toUpperCase() === codeUpper);
      const nextPromo = { ...promo, code: codeUpper };
      return {
        ...prev,
        promoCodes: exists
          ? prev.promoCodes.map((p) => (p.code.toUpperCase() === codeUpper ? nextPromo : p))
          : [nextPromo, ...prev.promoCodes],
      };
    });
    showToast(`Saved promo code ${promo.code.toUpperCase()}.`);
  };

  const deletePromo = (code: string) => {
    setState((prev) => ({
      ...prev,
      promoCodes: prev.promoCodes.filter((p) => p.code !== code),
    }));
    showToast(`Removed promo ${code}.`);
  };

  const submitContactMessage = (msg: Omit<ContactMessage, 'id' | 'createdAt'>) => {
    setState((prev) => ({
      ...prev,
      contactMessages: [
        { ...msg, id: `msg-${Date.now()}`, createdAt: new Date().toISOString() },
        ...prev.contactMessages,
      ],
    }));
    showToast('Message received. Our concierge will respond shortly.');
  };

  return (
    <SalonContext.Provider
      value={{
        state,
        currentUser,
        toast,
        showToast,
        clearToast,
        login,
        signup,
        logout,
        updateProfile,
        toggleFavoriteStylist,
        createAppointment,
        updateAppointmentStatus,
        rescheduleAppointment,
        submitAppointmentReview,
        upsertService,
        deleteService,
        upsertStylist,
        deleteStylist,
        addBlockedSlot,
        removeBlockedSlot,
        upsertPackage,
        deletePackage,
        upsertPromo,
        deletePromo,
        submitContactMessage,
      }}
    >
      {children}
    </SalonContext.Provider>
  );
}

export function useSalon() {
  const ctx = useContext(SalonContext);
  if (!ctx) throw new Error('useSalon must be used inside SalonProvider');
  return ctx;
}
