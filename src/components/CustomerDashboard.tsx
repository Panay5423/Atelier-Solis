import { Calendar, LogOut, Star, X } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { useSalon } from '../context/SalonContext';
import type { Appointment, PageRoute } from '../types/salon';
import {
  formatDateDisplay,
  formatINR,
  formatTimeSlotLabel,
  getTodayISO,
  isSlotUnavailable,
  TIME_SLOTS,
} from '../utils/bookingLogic';
import { MediaImage } from './MediaImage';

interface CustomerDashboardProps {
  onNavigate: (route: PageRoute) => void;
  onBookWithStylist: (stylistId: string) => void;
  onViewStylist: (stylistId: string) => void;
}

export function CustomerDashboard({
  onNavigate,
  onBookWithStylist,
  onViewStylist,
}: CustomerDashboardProps) {
  const {
    state,
    currentUser,
    login,
    signup,
    logout,
    updateProfile,
    toggleFavoriteStylist,
    updateAppointmentStatus,
    rescheduleAppointment,
    submitAppointmentReview,
  } = useSalon();

  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authError, setAuthError] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [signupName, setSignupName] = useState('');
  const [signupPhone, setSignupPhone] = useState('');

  const [activeTab, setActiveTab] = useState<'upcoming' | 'history' | 'favorites' | 'profile'>('upcoming');
  const [rescheduleTarget, setRescheduleTarget] = useState<Appointment | null>(null);
  const [newDate, setNewDate] = useState(getTodayISO());
  const [newTimeSlot, setNewTimeSlot] = useState('');
  const [rescheduleError, setRescheduleError] = useState('');

  const [reviewTarget, setReviewTarget] = useState<Appointment | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const [profName, setProfName] = useState(currentUser?.name || '');
  const [profPhone, setProfPhone] = useState(currentUser?.phone || '');
  const [profEmail, setProfEmail] = useState(currentUser?.email || '');

  const myAppointments = useMemo(() => {
    if (!currentUser) return [];
    return state.appointments.filter(
      (a) =>
        a.userId === currentUser.id ||
        a.customerEmail.toLowerCase() === currentUser.email.toLowerCase()
    );
  }, [state.appointments, currentUser]);

  const upcoming = myAppointments.filter(
    (a) => a.status === 'pending' || a.status === 'confirmed'
  );
  const history = myAppointments.filter(
    (a) => a.status === 'completed' || a.status === 'cancelled' || a.status === 'rejected'
  );

  const favoriteStylists = state.stylists.filter((s) =>
    currentUser?.favoriteStylistIds.includes(s.id)
  );

  const handleAuthSubmit = (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (authMode === 'login') {
      const res = login(loginEmail, loginPassword);
      if (!res.ok) setAuthError(res.error || 'Could not sign in.');
      else if (res.user) {
        setProfName(res.user.name);
        setProfPhone(res.user.phone);
        setProfEmail(res.user.email);
      }
    } else {
      const res = signup({
        name: signupName,
        email: loginEmail,
        phone: signupPhone,
        password: loginPassword,
      });
      if (!res.ok) setAuthError(res.error || 'Could not create account.');
      else if (res.user) {
        setProfName(res.user.name);
        setProfPhone(res.user.phone);
        setProfEmail(res.user.email);
      }
    }
  };

  if (!currentUser) {
    return (
      <div className="bg-[#F8F5F0] pt-32 pb-24">
        <div className="max-w-md mx-auto px-5">
          <div className="bg-[#FDFBF7] hairline-all p-8 sm:p-10 space-y-6">
            <div>
              <p className="text-xs text-[#9A7A45] mb-2">Client Portal</p>
              <h1 className="font-serif-display text-4xl text-[#141312]">
                {authMode === 'login' ? 'Welcome back' : 'Create an account'}
              </h1>
              <p className="text-sm text-[#5F5A52] mt-2">
                Manage bookings, track loyalty points, and save your favorite stylists.
              </p>
            </div>

            <div className="grid grid-cols-2 bg-[#EFEAE1] p-1">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                }}
                className={`py-2 text-xs font-medium cursor-pointer ${
                  authMode === 'login' ? 'bg-[#FDFBF7] text-[#141312]' : 'text-[#5F5A52]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signup');
                  setAuthError('');
                }}
                className={`py-2 text-xs font-medium cursor-pointer ${
                  authMode === 'signup' ? 'bg-[#FDFBF7] text-[#141312]' : 'text-[#5F5A52]'
                }`}
              >
                Sign Up
              </button>
            </div>

            {authError && (
              <div className="p-3 bg-[#9E2A2B]/8 border border-[#9E2A2B]/25 text-xs text-[#9E2A2B]">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === 'signup' && (
                <>
                  <div>
                    <label htmlFor="auth-name" className="block text-xs font-medium text-[#1C1A18] mb-1">
                      Full Name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      required
                      value={signupName}
                      onChange={(e) => setSignupName(e.target.value)}
                      className="w-full px-4 py-2.5 bg-[#F8F5F0] border border-[#141312]/15 text-sm focus:border-[#B4925A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="auth-phone" className="block text-xs font-medium text-[#1C1A18] mb-1">
                      Phone Number
                    </label>
                    <input
                      id="auth-phone"
                      type="tel"
                      required
                      value={signupPhone}
                      onChange={(e) => setSignupPhone(e.target.value)}
                      className="w-full px-4 py-2.5 bg-[#F8F5F0] border border-[#141312]/15 text-sm focus:border-[#B4925A] focus:outline-none"
                    />
                  </div>
                </>
              )}
              <div>
                <label htmlFor="auth-email" className="block text-xs font-medium text-[#1C1A18] mb-1">
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#F8F5F0] border border-[#141312]/15 text-sm focus:border-[#B4925A] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="auth-pass" className="block text-xs font-medium text-[#1C1A18] mb-1">
                  Password
                </label>
                <input
                  id="auth-pass"
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#F8F5F0] border border-[#141312]/15 text-sm focus:border-[#B4925A] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 bg-[#141312] text-[#F8F5F0] text-sm font-medium hover:bg-[#B4925A] hover:text-[#141312] transition-colors cursor-pointer"
              >
                {authMode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            </form>

            <div className="pt-4 border-t border-[#141312]/10 space-y-2">
              <p className="text-xs text-[#5F5A52]">Explore instantly with a demo account:</p>
              <button
                type="button"
                onClick={() => {
                  const res = login('guest@ateliersolis.in', 'password123');
                  if (res.user) {
                    setProfName(res.user.name);
                    setProfPhone(res.user.phone);
                    setProfEmail(res.user.email);
                  }
                }}
                className="w-full py-2.5 border border-[#141312]/25 text-xs font-medium text-[#141312] hover:bg-[#EFEAE1] transition-colors cursor-pointer"
              >
                Sign in as Guest (Aanya Verma · Solis Gold)
              </button>
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="w-full py-2 text-xs text-[#9A7A45] hover:text-[#141312] cursor-pointer"
              >
                Go to Admin Console →
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F8F5F0] pt-28 pb-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#141312]/12 mb-10">
          <div>
            <p className="text-sm text-[#9A7A45] mb-2">Customer Portal</p>
            <h1 className="font-serif-display text-4xl sm:text-5xl text-[#141312]">
              Hello, {currentUser.name}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('booking')}
              className="px-5 py-2.5 bg-[#141312] text-[#F8F5F0] text-xs font-medium hover:bg-[#B4925A] hover:text-[#141312] cursor-pointer"
            >
              New Appointment
            </button>
            {currentUser.role === 'admin' && (
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="px-5 py-2.5 border border-[#141312]/25 text-xs font-medium text-[#141312] cursor-pointer"
              >
                Admin Console
              </button>
            )}
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#141312]/20 text-xs text-[#5F5A52] hover:text-[#141312] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" strokeWidth={1.5} />
              Sign Out
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-[#141312] text-[#F8F5F0] p-6 space-y-1">
            <p className="text-xs text-[#D1B47E]">Membership Status</p>
            <p className="font-serif-display text-3xl">{currentUser.membershipTier}</p>
            <p className="text-xs text-[#F8F5F0]/60">
              {currentUser.membershipValidUntil
                ? `Valid until ${currentUser.membershipValidUntil}`
                : 'Upgrade anytime in Packages'}
            </p>
          </div>
          <div className="bg-[#FDFBF7] hairline-all p-6 space-y-1">
            <p className="text-xs text-[#5F5A52]">Loyalty Points Balance</p>
            <p className="font-serif-display text-3xl text-[#141312] tabular-nums">
              {currentUser.loyaltyPoints.toLocaleString('en-IN')} pts
            </p>
            <p className="text-xs text-[#9A7A45]">Worth {formatINR(currentUser.loyaltyPoints)} at checkout</p>
          </div>
          <div className="bg-[#FDFBF7] hairline-all p-6 space-y-1">
            <p className="text-xs text-[#5F5A52]">Upcoming Bookings</p>
            <p className="font-serif-display text-3xl text-[#141312] tabular-nums">{upcoming.length}</p>
            <p className="text-xs text-[#5F5A52]">{history.length} past visits recorded</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-8 border-b border-[#141312]/12 pb-4" role="tablist">
          {[
            { id: 'upcoming', label: `Upcoming (${upcoming.length})` },
            { id: 'history', label: `History (${history.length})` },
            { id: 'favorites', label: `Favorite Stylists (${favoriteStylists.length})` },
            { id: 'profile', label: 'Personal Profile' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeTab === t.id}
              onClick={() => setActiveTab(t.id as typeof activeTab)}
              className={`px-4 py-2 text-xs sm:text-sm font-medium cursor-pointer ${
                activeTab === t.id
                  ? 'bg-[#141312] text-[#F8F5F0]'
                  : 'text-[#5F5A52] hover:bg-[#EFEAE1] hover:text-[#141312]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* UPCOMING */}
        {activeTab === 'upcoming' && (
          <div className="space-y-4">
            {upcoming.length === 0 ? (
              <div className="bg-[#FDFBF7] hairline-all p-12 text-center space-y-4">
                <Calendar className="w-6 h-6 mx-auto text-[#B4925A]" strokeWidth={1.5} />
                <p className="font-serif-display text-2xl text-[#141312]">No upcoming appointments</p>
                <button
                  type="button"
                  onClick={() => onNavigate('booking')}
                  className="px-6 py-2.5 bg-[#141312] text-[#F8F5F0] text-xs font-medium cursor-pointer"
                >
                  Book Your Next Visit
                </button>
              </div>
            ) : (
              upcoming.map((appt) => (
                <div
                  key={appt.id}
                  className="bg-[#FDFBF7] hairline-all p-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
                >
                  <div className="space-y-1.5">
                    <p className="text-xs text-[#5F5A52] font-mono tabular-nums">
                      {appt.id} · Status: <span className="capitalize text-[#141312] font-sans font-medium">{appt.status}</span>
                    </p>
                    <h3 className="font-serif-display text-2xl text-[#141312]">
                      {appt.serviceNames.join(', ')}
                    </h3>
                    <p className="text-sm text-[#5F5A52] tabular-nums">
                      {formatDateDisplay(appt.date)} at {formatTimeSlotLabel(appt.timeSlot)} · Styled by {appt.stylistName}
                    </p>
                    <p className="text-xs text-[#1C1A18] tabular-nums">
                      Total: {formatINR(appt.totalAmount)} ({appt.paymentStatus === 'paid' ? 'Paid Online' : 'Pay at Salon'})
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setRescheduleTarget(appt);
                        setNewDate(appt.date);
                        setNewTimeSlot('');
                        setRescheduleError('');
                      }}
                      className="px-4 py-2 border border-[#141312]/25 text-xs font-medium text-[#141312] hover:border-[#141312] cursor-pointer"
                    >
                      Reschedule
                    </button>
                    <button
                      type="button"
                      onClick={() => updateAppointmentStatus(appt.id, 'cancelled')}
                      className="px-4 py-2 border border-[#9E2A2B]/35 text-xs font-medium text-[#9E2A2B] hover:bg-[#9E2A2B]/8 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* HISTORY */}
        {activeTab === 'history' && (
          <div className="space-y-4">
            {history.length === 0 ? (
              <p className="text-sm text-[#5F5A52] py-10">No completed or past appointments yet.</p>
            ) : (
              history.map((appt) => (
                <div
                  key={appt.id}
                  className="bg-[#FDFBF7] hairline-all p-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
                >
                  <div className="space-y-1">
                    <p className="text-xs text-[#5F5A52] font-mono">
                      {appt.id} · <span className="capitalize font-sans">{appt.status}</span>
                    </p>
                    <h3 className="font-serif-display text-2xl text-[#141312]">
                      {appt.serviceNames.join(', ')}
                    </h3>
                    <p className="text-xs text-[#5F5A52] tabular-nums">
                      {formatDateDisplay(appt.date)} · {appt.stylistName} · {formatINR(appt.totalAmount)}
                    </p>
                  </div>
                  {appt.status === 'completed' && !appt.reviewed ? (
                    <button
                      type="button"
                      onClick={() => {
                        setReviewTarget(appt);
                        setReviewRating(5);
                        setReviewComment('');
                      }}
                      className="px-4 py-2 bg-[#141312] text-[#F8F5F0] text-xs font-medium cursor-pointer"
                    >
                      Leave a Review
                    </button>
                  ) : appt.reviewed ? (
                    <span className="inline-flex items-center gap-1 text-xs text-[#9A7A45]">
                      <Star className="w-3.5 h-3.5 fill-[#B4925A] text-[#B4925A]" />
                      Reviewed ({appt.rating}.0)
                    </span>
                  ) : null}
                </div>
              ))
            )}
          </div>
        )}

        {/* FAVORITE STYLISTS */}
        {activeTab === 'favorites' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {favoriteStylists.length === 0 ? (
              <div className="col-span-full bg-[#FDFBF7] hairline-all p-10 text-center space-y-3">
                <p className="font-serif-display text-2xl text-[#141312]">No favorite stylists saved</p>
                <button
                  type="button"
                  onClick={() => onNavigate('team')}
                  className="px-5 py-2.5 bg-[#141312] text-[#F8F5F0] text-xs font-medium cursor-pointer"
                >
                  Browse Our Team
                </button>
              </div>
            ) : (
              favoriteStylists.map((stylist) => (
                <div key={stylist.id} className="bg-[#FDFBF7] hairline-all p-5 space-y-4">
                  <div className="aspect-[4/3] overflow-hidden bg-[#EFEAE1]">
                    <MediaImage
                      src={stylist.portrait}
                      alt={stylist.name}
                      objectPosition={stylist.portraitPosition}
                    />
                  </div>
                  <div>
                    <h3 className="font-serif-display text-2xl text-[#141312]">{stylist.name}</h3>
                    <p className="text-xs text-[#5F5A52]">{stylist.designation}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onBookWithStylist(stylist.id)}
                      className="flex-1 py-2 bg-[#141312] text-[#F8F5F0] text-xs font-medium cursor-pointer"
                    >
                      Book
                    </button>
                    <button
                      type="button"
                      onClick={() => onViewStylist(stylist.id)}
                      className="py-2 px-3 border border-[#141312]/20 text-xs cursor-pointer"
                    >
                      Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFavoriteStylist(stylist.id)}
                      className="py-2 px-3 border border-[#141312]/20 text-xs text-[#5F5A52] cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* PROFILE */}
        {activeTab === 'profile' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateProfile({ name: profName, phone: profPhone, email: profEmail });
            }}
            className="max-w-xl bg-[#FDFBF7] hairline-all p-8 space-y-5"
          >
            <h2 className="font-serif-display text-3xl text-[#141312]">Personal Profile</h2>
            <div>
              <label htmlFor="prof-name" className="block text-xs font-medium text-[#1C1A18] mb-1.5">
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                value={profName}
                onChange={(e) => setProfName(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#F8F5F0] border border-[#141312]/15 text-sm"
              />
            </div>
            <div>
              <label htmlFor="prof-phone" className="block text-xs font-medium text-[#1C1A18] mb-1.5">
                Phone Number
              </label>
              <input
                id="prof-phone"
                type="tel"
                value={profPhone}
                onChange={(e) => setProfPhone(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#F8F5F0] border border-[#141312]/15 text-sm"
              />
            </div>
            <div>
              <label htmlFor="prof-email" className="block text-xs font-medium text-[#1C1A18] mb-1.5">
                Email Address
              </label>
              <input
                id="prof-email"
                type="email"
                value={profEmail}
                onChange={(e) => setProfEmail(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#F8F5F0] border border-[#141312]/15 text-sm"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 bg-[#141312] text-[#F8F5F0] text-sm font-medium cursor-pointer"
            >
              Save Changes
            </button>
          </form>
        )}
      </div>

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div
          className="fixed inset-0 z-50 bg-[#141312]/60 flex items-center justify-center p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Reschedule appointment"
        >
          <div className="bg-[#FDFBF7] max-w-md w-full p-6 space-y-5">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs text-[#9A7A45] font-mono">{rescheduleTarget.id}</p>
                <h3 className="font-serif-display text-2xl text-[#141312]">Reschedule Visit</h3>
              </div>
              <button type="button" onClick={() => setRescheduleTarget(null)} aria-label="Close" className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label htmlFor="resched-date" className="block text-xs font-medium mb-1">New Date</label>
              <input
                id="resched-date"
                type="date"
                min={getTodayISO()}
                value={newDate}
                onChange={(e) => {
                  setNewDate(e.target.value);
                  setNewTimeSlot('');
                }}
                className="w-full px-3 py-2 border border-[#141312]/20 text-sm bg-[#F8F5F0]"
              />
            </div>
            <div>
              <p className="text-xs font-medium mb-2">Available Times</p>
              <div className="grid grid-cols-3 gap-2">
                {TIME_SLOTS.map((slot) => {
                  const check = isSlotUnavailable({
                    stylistId: rescheduleTarget.stylistId,
                    date: newDate,
                    timeSlot: slot.value,
                    appointments: state.appointments,
                    blockedSlots: state.blockedSlots,
                    stylists: state.stylists,
                    ignoreAppointmentId: rescheduleTarget.id,
                  });
                  return (
                    <button
                      key={slot.value}
                      type="button"
                      disabled={check.unavailable}
                      onClick={() => setNewTimeSlot(slot.value)}
                      className={`py-2 text-xs border tabular-nums ${
                        check.unavailable
                          ? 'opacity-35 line-through cursor-not-allowed'
                          : newTimeSlot === slot.value
                          ? 'bg-[#141312] text-[#F8F5F0] border-[#141312] cursor-pointer'
                          : 'border-[#141312]/15 cursor-pointer'
                      }`}
                    >
                      {slot.label}
                    </button>
                  );
                })}
              </div>
            </div>
            {rescheduleError && <p className="text-xs text-[#9E2A2B]">{rescheduleError}</p>}
            <button
              type="button"
              onClick={() => {
                if (!newTimeSlot) {
                  setRescheduleError('Pick a time slot.');
                  return;
                }
                const res = rescheduleAppointment(rescheduleTarget.id, newDate, newTimeSlot);
                if (!res.ok) setRescheduleError(res.error || 'Could not reschedule.');
                else setRescheduleTarget(null);
              }}
              className="w-full py-3 bg-[#141312] text-[#F8F5F0] text-sm font-medium cursor-pointer"
            >
              Confirm New Slot
            </button>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {reviewTarget && (
        <div
          className="fixed inset-0 z-50 bg-[#141312]/60 flex items-center justify-center p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Leave a review"
        >
          <div className="bg-[#FDFBF7] max-w-md w-full p-6 space-y-5">
            <div className="flex justify-between items-start">
              <h3 className="font-serif-display text-2xl text-[#141312]">Rate your experience</h3>
              <button type="button" onClick={() => setReviewTarget(null)} aria-label="Close" className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  aria-label={`${star} stars`}
                  className="p-1 cursor-pointer"
                >
                  <Star
                    className={`w-6 h-6 ${
                      star <= reviewRating ? 'fill-[#B4925A] text-[#B4925A]' : 'text-[#D8D0C4]'
                    }`}
                  />
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share a note about your stylist and visit..."
              className="w-full p-3 bg-[#F8F5F0] border border-[#141312]/15 text-sm resize-none"
            />
            <button
              type="button"
              onClick={() => {
                if (!reviewComment.trim()) return;
                submitAppointmentReview(reviewTarget.id, reviewRating, reviewComment.trim());
                setReviewTarget(null);
              }}
              className="w-full py-3 bg-[#141312] text-[#F8F5F0] text-sm font-medium cursor-pointer"
            >
              Submit Review
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
