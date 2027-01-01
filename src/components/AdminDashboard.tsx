import {
  Calendar,
  LayoutDashboard,
  LogOut,
  Plus,
  Scissors,
  Tag,
  Trash2,
  Users,
} from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useSalon } from '../context/SalonContext';
import { ASSETS, SERVICE_CATEGORIES } from '../data/seedData';
import type { AppointmentStatus, PageRoute, ServiceCategory } from '../types/salon';
import {
  computeDashboardMetrics,
  formatDateDisplay,
  formatDuration,
  formatINR,
  formatTimeSlotLabel,
  getTodayISO,
  TIME_SLOTS,
} from '../utils/bookingLogic';

interface AdminDashboardProps {
  onNavigate: (route: PageRoute) => void;
}

type AdminSection = 'overview' | 'appointments' | 'services' | 'stylists' | 'offers' | 'customers';

export function AdminDashboard({ onNavigate }: AdminDashboardProps) {
  const {
    state,
    currentUser,
    login,
    logout,
    updateAppointmentStatus,
    upsertService,
    deleteService,
    upsertStylist,
    deleteStylist,
    addBlockedSlot,
    removeBlockedSlot,
    upsertPromo,
    deletePromo,
  } = useSalon();

  const [adminEmail, setAdminEmail] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [authError, setAuthError] = useState('');

  const [section, setSection] = useState<AdminSection>('overview');
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | 'all'>('all');

  // Add service form
  const [svcName, setSvcName] = useState('');
  const [svcCategory, setSvcCategory] = useState<ServiceCategory>('Hair Services');
  const [svcPrice, setSvcPrice] = useState('2500');
  const [svcDuration, setSvcDuration] = useState('60');
  const [svcDesc, setSvcDesc] = useState('');

  // Block slot form
  const [blockStylistId, setBlockStylistId] = useState('all');
  const [blockDate, setBlockDate] = useState(getTodayISO());
  const [blockTime, setBlockTime] = useState('11:30');
  const [blockReason, setBlockReason] = useState('Staff training');

  // Add promo form
  const [promoCode, setPromoCode] = useState('');
  const [promoValue, setPromoValue] = useState('10');
  const [promoMin, setPromoMin] = useState('2000');

  const metrics = useMemo(() => computeDashboardMetrics(state.appointments), [state.appointments]);

  const categoryRevenue = useMemo(() => {
    const map = new Map<string, number>();
    for (const appt of state.appointments) {
      if (appt.status === 'cancelled' || appt.status === 'rejected') continue;
      const firstSvc = state.services.find((s) => s.id === appt.serviceIds[0]);
      const key = firstSvc?.category || 'Packages';
      map.set(key, (map.get(key) || 0) + appt.totalAmount);
    }
    return Array.from(map.entries()).map(([name, revenue]) => ({ name, revenue }));
  }, [state.appointments, state.services]);

  const filteredAppointments = useMemo(() => {
    if (statusFilter === 'all') return state.appointments;
    return state.appointments.filter((a) => a.status === statusFilter);
  }, [state.appointments, statusFilter]);

  // Require Admin role
  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="bg-[#F8F5F0] pt-32 pb-24">
        <div className="max-w-md mx-auto px-5">
          <div className="bg-[#FDFBF7] hairline-all p-8 sm:p-10 space-y-6">
            <div>
              <p className="text-xs text-[#9A7A45] mb-2">Studio Management</p>
              <h1 className="font-serif-display text-4xl text-[#141312]">Admin Console</h1>
              <p className="text-sm text-[#5F5A52] mt-2">
                Sign in with an administrator account to manage appointments, services, stylists, schedules, and analytics.
              </p>
            </div>

            {authError && (
              <div className="p-3 bg-[#9E2A2B]/8 border border-[#9E2A2B]/25 text-xs text-[#9E2A2B]">
                {authError}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setAuthError('');
                const res = login(adminEmail, adminPass);
                if (!res.ok) setAuthError(res.error || 'Invalid credentials.');
                else if (res.user?.role !== 'admin') setAuthError('This account does not have admin access.');
              }}
              className="space-y-4"
            >
              <div>
                <label htmlFor="adm-email" className="block text-xs font-medium mb-1">Admin Email</label>
                <input
                  id="adm-email"
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#F8F5F0] border border-[#141312]/15 text-sm"
                />
              </div>
              <div>
                <label htmlFor="adm-pass" className="block text-xs font-medium mb-1">Password</label>
                <input
                  id="adm-pass"
                  type="password"
                  required
                  value={adminPass}
                  onChange={(e) => setAdminPass(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#F8F5F0] border border-[#141312]/15 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 bg-[#141312] text-[#F8F5F0] text-sm font-medium cursor-pointer"
              >
                Sign In to Console
              </button>
            </form>

            <div className="pt-4 border-t border-[#141312]/10 space-y-2">
              <button
                type="button"
                onClick={() => login('admin@ateliersolis.in', 'admin123')}
                className="w-full py-2.5 border border-[#141312]/25 text-xs font-medium text-[#141312] hover:bg-[#EFEAE1] cursor-pointer"
              >
                Enter Demo Admin (admin@ateliersolis.in)
              </button>
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="w-full py-2 text-xs text-[#5F5A52] hover:text-[#141312] cursor-pointer"
              >
                Return to Website
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleAddService = (e: FormEvent) => {
    e.preventDefault();
    if (!svcName.trim()) return;
    upsertService({
      id: `svc-${Date.now()}`,
      name: svcName.trim(),
      category: svcCategory,
      description: svcDesc.trim() || 'Signature atelier treatment tailored during your consultation.',
      price: Math.max(0, Number(svcPrice) || 1000),
      durationMinutes: Math.max(15, Number(svcDuration) || 60),
      image: svcCategory === 'Grooming' ? ASSETS.grooming : svcCategory === 'Makeup' ? ASSETS.makeup : svcCategory === 'Skin & Facial' ? ASSETS.facial : ASSETS.hair,
    });
    setSvcName('');
    setSvcDesc('');
  };

  const handleAddPromo = (e: FormEvent) => {
    e.preventDefault();
    if (!promoCode.trim()) return;
    upsertPromo({
      code: promoCode.trim().toUpperCase(),
      label: `${promoValue}% off bookings above ${formatINR(Number(promoMin) || 0)}`,
      discountType: 'percent',
      value: Math.max(1, Math.min(75, Number(promoValue) || 10)),
      minOrder: Math.max(0, Number(promoMin) || 0),
      active: true,
    });
    setPromoCode('');
  };

  const navItems: { id: AdminSection; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'appointments', label: 'Appointments', icon: Calendar },
    { id: 'services', label: 'Services', icon: Scissors },
    { id: 'stylists', label: 'Team & Schedules', icon: Users },
    { id: 'offers', label: 'Offers & Promos', icon: Tag },
    { id: 'customers', label: 'Customers', icon: Users },
  ];

  return (
    <div className="bg-[#F8F5F0] pt-16 min-h-screen flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 bg-[#141312] text-[#F8F5F0] p-6 flex flex-col justify-between shrink-0">
        <div className="space-y-8">
          <div>
            <p className="text-xs text-[#D1B47E]">Studio Console</p>
            <p className="font-serif-display text-2xl mt-1">Atelier Solis</p>
          </div>
          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 text-sm whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#D1B47E] text-[#141312] font-medium'
                      : 'text-[#F8F5F0]/72 hover:text-[#F8F5F0] hover:bg-[#F8F5F0]/8'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={logout}
          className="hidden lg:flex items-center gap-2 text-xs text-[#F8F5F0]/65 hover:text-[#D1B47E] pt-8 cursor-pointer"
        >
          <LogOut className="w-4 h-4" strokeWidth={1.5} />
          Sign Out ({currentUser.name})
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 sm:p-10 space-y-8 min-w-0">
        {/* OVERVIEW */}
        {section === 'overview' && (
          <>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs text-[#9A7A45]">Dashboard</p>
                <h1 className="font-serif-display text-4xl text-[#141312]">Studio Overview</h1>
              </div>
              <button
                type="button"
                onClick={() => setSection('appointments')}
                className="px-4 py-2 bg-[#141312] text-[#F8F5F0] text-xs font-medium cursor-pointer"
              >
                Manage Bookings
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { label: 'Total Appointments', value: String(metrics.totalAppointments) },
                { label: "Today's Bookings", value: String(metrics.todayBookingsCount) },
                { label: 'Pending Confirmation', value: String(metrics.pendingCount) },
                { label: 'Projected Revenue', value: formatINR(metrics.totalRevenue) },
              ].map((card) => (
                <div key={card.label} className="bg-[#FDFBF7] hairline-all p-5 space-y-1.5">
                  <p className="text-xs text-[#5F5A52]">{card.label}</p>
                  <p className="font-serif-display text-3xl text-[#141312] tabular-nums">{card.value}</p>
                </div>
              ))}
            </div>

            <div className="bg-[#FDFBF7] hairline-all p-6 space-y-4">
              <h2 className="font-serif-display text-2xl text-[#141312]">Revenue by Category</h2>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryRevenue}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(20,19,18,0.08)" />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#5F5A52' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#5F5A52' }} />
                    <Tooltip
                      cursor={{ fill: 'rgba(180, 146, 90, 0.1)' }}
                      formatter={(val: unknown) => [formatINR(Number(val) || 0), 'Revenue']}
                      contentStyle={{ background: '#141312', border: 'none', color: '#F8F5F0', fontSize: 12 }}
                    />
                    <Bar dataKey="revenue" fill="#B4925A" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        )}

        {/* APPOINTMENTS */}
        {section === 'appointments' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h1 className="font-serif-display text-4xl text-[#141312]">Appointments</h1>
              <div className="flex flex-wrap gap-2">
                {(['all', 'pending', 'confirmed', 'completed', 'cancelled'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3.5 py-1.5 text-xs capitalize cursor-pointer ${
                      statusFilter === st
                        ? 'bg-[#141312] text-[#F8F5F0]'
                        : 'bg-[#FDFBF7] hairline-all text-[#5F5A52]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-[#FDFBF7] hairline-all overflow-x-auto">
              <table className="w-full text-left text-sm min-w-[780px]">
                <thead className="border-b border-[#141312]/12 text-xs text-[#5F5A52]">
                  <tr>
                    <th className="py-3.5 px-4 font-medium">ID</th>
                    <th className="py-3.5 px-4 font-medium">Guest</th>
                    <th className="py-3.5 px-4 font-medium">Services</th>
                    <th className="py-3.5 px-4 font-medium">Stylist</th>
                    <th className="py-3.5 px-4 font-medium">Date &amp; Time</th>
                    <th className="py-3.5 px-4 font-medium text-right">Amount</th>
                    <th className="py-3.5 px-4 font-medium">Status</th>
                    <th className="py-3.5 px-4 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#141312]/8">
                  {filteredAppointments.map((a) => (
                    <tr key={a.id} className="hover:bg-[#F8F5F0]">
                      <td className="py-3.5 px-4 font-mono text-xs tabular-nums">{a.id}</td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-[#141312]">{a.customerName}</p>
                        <p className="text-xs text-[#5F5A52]">{a.customerPhone}</p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#1C1A18] max-w-[200px] truncate">
                        {a.serviceNames.join(', ')}
                      </td>
                      <td className="py-3.5 px-4 text-xs">{a.stylistName}</td>
                      <td className="py-3.5 px-4 text-xs tabular-nums">
                        {formatDateDisplay(a.date)} · {formatTimeSlotLabel(a.timeSlot)}
                      </td>
                      <td className="py-3.5 px-4 text-right tabular-nums font-medium">
                        {formatINR(a.totalAmount)}
                      </td>
                      <td className="py-3.5 px-4 text-xs capitalize">{a.status}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex gap-1.5 text-xs">
                          {a.status === 'pending' && (
                            <>
                              <button
                                type="button"
                                onClick={() => updateAppointmentStatus(a.id, 'confirmed')}
                                className="px-2.5 py-1 bg-[#141312] text-[#F8F5F0] cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => updateAppointmentStatus(a.id, 'rejected')}
                                className="px-2.5 py-1 border border-[#9E2A2B]/40 text-[#9E2A2B] cursor-pointer"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          {a.status === 'confirmed' && (
                            <button
                              type="button"
                              onClick={() => updateAppointmentStatus(a.id, 'completed')}
                              className="px-2.5 py-1 bg-[#B4925A] text-[#141312] cursor-pointer"
                            >
                              Complete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SERVICES CRUD */}
        {section === 'services' && (
          <div className="space-y-8">
            <h1 className="font-serif-display text-4xl text-[#141312]">Manage Services</h1>
            <form onSubmit={handleAddService} className="bg-[#FDFBF7] hairline-all p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <input
                type="text"
                required
                placeholder="Service name"
                value={svcName}
                onChange={(e) => setSvcName(e.target.value)}
                className="px-3 py-2.5 bg-[#F8F5F0] border border-[#141312]/15 text-sm"
              />
              <select
                value={svcCategory}
                onChange={(e) => setSvcCategory(e.target.value as ServiceCategory)}
                className="px-3 py-2.5 bg-[#F8F5F0] border border-[#141312]/15 text-sm"
              >
                {SERVICE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input
                type="number"
                placeholder="Price (INR)"
                value={svcPrice}
                onChange={(e) => setSvcPrice(e.target.value)}
                className="px-3 py-2.5 bg-[#F8F5F0] border border-[#141312]/15 text-sm tabular-nums"
              />
              <input
                type="number"
                placeholder="Minutes"
                value={svcDuration}
                onChange={(e) => setSvcDuration(e.target.value)}
                className="px-3 py-2.5 bg-[#F8F5F0] border border-[#141312]/15 text-sm tabular-nums"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 bg-[#141312] text-[#F8F5F0] text-xs font-medium px-4 py-2.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Service
              </button>
              <input
                type="text"
                placeholder="Short description (optional)"
                value={svcDesc}
                onChange={(e) => setSvcDesc(e.target.value)}
                className="sm:col-span-2 lg:col-span-5 px-3 py-2 bg-[#F8F5F0] border border-[#141312]/15 text-sm"
              />
            </form>

            <div className="bg-[#FDFBF7] hairline-all overflow-x-auto">
              <table className="w-full text-left text-sm min-w-[640px]">
                <thead className="border-b border-[#141312]/12 text-xs text-[#5F5A52]">
                  <tr>
                    <th className="py-3 px-4 font-medium">Service</th>
                    <th className="py-3 px-4 font-medium">Category</th>
                    <th className="py-3 px-4 font-medium">Duration</th>
                    <th className="py-3 px-4 font-medium text-right">Price</th>
                    <th className="py-3 px-4 font-medium text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#141312]/8">
                  {state.services.map((s) => (
                    <tr key={s.id}>
                      <td className="py-3 px-4 font-medium text-[#141312]">{s.name}</td>
                      <td className="py-3 px-4 text-xs text-[#5F5A52]">{s.category}</td>
                      <td className="py-3 px-4 text-xs tabular-nums">{formatDuration(s.durationMinutes)}</td>
                      <td className="py-3 px-4 text-right tabular-nums">{formatINR(s.price)}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => deleteService(s.id)}
                          aria-label={`Delete ${s.name}`}
                          className="p-1.5 text-[#5F5A52] hover:text-[#9E2A2B] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* STYLISTS & BLOCKED SLOTS */}
        {section === 'stylists' && (
          <div className="space-y-8">
            <h1 className="font-serif-display text-4xl text-[#141312]">Team &amp; Schedule Controls</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {state.stylists.map((st) => (
                <div key={st.id} className="bg-[#FDFBF7] hairline-all p-5 space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h3 className="font-serif-display text-2xl text-[#141312]">{st.name}</h3>
                      <p className="text-xs text-[#5F5A52]">{st.designation}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteStylist(st.id)}
                      aria-label={`Remove ${st.name}`}
                      className="text-[#5F5A52] hover:text-[#9E2A2B] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-[#5F5A52]">Days: {st.workingDays.join(', ')}</p>
                  <button
                    type="button"
                    onClick={() => upsertStylist({ ...st, available: !st.available })}
                    className={`w-full py-2 text-xs font-medium cursor-pointer ${
                      st.available ? 'bg-[#141312] text-[#F8F5F0]' : 'border border-[#141312]/25 text-[#5F5A52]'
                    }`}
                  >
                    {st.available ? 'Accepting Bookings' : 'Paused / On Leave'}
                  </button>
                </div>
              ))}
            </div>

            <div className="bg-[#FDFBF7] hairline-all p-6 space-y-5">
              <h2 className="font-serif-display text-2xl text-[#141312]">Block Unavailable Time Slot</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addBlockedSlot({
                    stylistId: blockStylistId,
                    date: blockDate,
                    timeSlot: blockTime,
                    reason: blockReason || 'Unavailable',
                  });
                }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
              >
                <select
                  value={blockStylistId}
                  onChange={(e) => setBlockStylistId(e.target.value)}
                  className="px-3 py-2 bg-[#F8F5F0] border border-[#141312]/15 text-xs"
                >
                  <option value="all">All Specialists</option>
                  {state.stylists.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
                <input
                  type="date"
                  value={blockDate}
                  onChange={(e) => setBlockDate(e.target.value)}
                  className="px-3 py-2 bg-[#F8F5F0] border border-[#141312]/15 text-xs"
                />
                <select
                  value={blockTime}
                  onChange={(e) => setBlockTime(e.target.value)}
                  className="px-3 py-2 bg-[#F8F5F0] border border-[#141312]/15 text-xs"
                >
                  {TIME_SLOTS.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
                <input
                  type="text"
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  placeholder="Reason"
                  className="px-3 py-2 bg-[#F8F5F0] border border-[#141312]/15 text-xs"
                />
                <button type="submit" className="bg-[#141312] text-[#F8F5F0] text-xs font-medium py-2 cursor-pointer">
                  Block Slot
                </button>
              </form>

              <div className="divide-y divide-[#141312]/8">
                {state.blockedSlots.map((b) => (
                  <div key={b.id} className="py-3 flex justify-between items-center text-xs">
                    <span>
                      {b.stylistId === 'all' ? 'All Studio' : state.stylists.find((s) => s.id === b.stylistId)?.name} ·{' '}
                      {formatDateDisplay(b.date)} at {formatTimeSlotLabel(b.timeSlot)} — {b.reason}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeBlockedSlot(b.id)}
                      className="text-[#9E2A2B] hover:underline cursor-pointer"
                    >
                      Reopen
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* OFFERS & PROMOS */}
        {section === 'offers' && (
          <div className="space-y-8">
            <h1 className="font-serif-display text-4xl text-[#141312]">Offers &amp; Promo Codes</h1>
            <form onSubmit={handleAddPromo} className="bg-[#FDFBF7] hairline-all p-6 grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="text"
                required
                placeholder="Code e.g. LUXE20"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                className="px-3 py-2 bg-[#F8F5F0] border border-[#141312]/15 text-sm uppercase font-mono"
              />
              <input
                type="number"
                placeholder="Discount %"
                value={promoValue}
                onChange={(e) => setPromoValue(e.target.value)}
                className="px-3 py-2 bg-[#F8F5F0] border border-[#141312]/15 text-sm tabular-nums"
              />
              <input
                type="number"
                placeholder="Min Order (INR)"
                value={promoMin}
                onChange={(e) => setPromoMin(e.target.value)}
                className="px-3 py-2 bg-[#F8F5F0] border border-[#141312]/15 text-sm tabular-nums"
              />
              <button type="submit" className="bg-[#141312] text-[#F8F5F0] text-xs font-medium py-2.5 cursor-pointer">
                Add Promo
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {state.promoCodes.map((p) => (
                <div key={p.code} className="bg-[#FDFBF7] hairline-all p-5 flex justify-between items-start gap-3">
                  <div>
                    <p className="font-mono text-sm font-medium text-[#141312]">{p.code}</p>
                    <p className="text-xs text-[#5F5A52] mt-1">{p.label}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deletePromo(p.code)}
                    aria-label={`Delete promo ${p.code}`}
                    className="text-[#5F5A52] hover:text-[#9E2A2B] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CUSTOMERS */}
        {section === 'customers' && (
          <div className="space-y-6">
            <h1 className="font-serif-display text-4xl text-[#141312]">Customers &amp; Inquiries</h1>
            <div className="bg-[#FDFBF7] hairline-all overflow-x-auto">
              <table className="w-full text-left text-sm min-w-[600px]">
                <thead className="border-b border-[#141312]/12 text-xs text-[#5F5A52]">
                  <tr>
                    <th className="py-3 px-4 font-medium">Name</th>
                    <th className="py-3 px-4 font-medium">Email</th>
                    <th className="py-3 px-4 font-medium">Role</th>
                    <th className="py-3 px-4 font-medium">Membership</th>
                    <th className="py-3 px-4 font-medium text-right">Loyalty Pts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#141312]/8">
                  {state.users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 px-4 font-medium">{u.name}</td>
                      <td className="py-3 px-4 text-xs text-[#5F5A52]">{u.email}</td>
                      <td className="py-3 px-4 text-xs capitalize">{u.role}</td>
                      <td className="py-3 px-4 text-xs">{u.membershipTier}</td>
                      <td className="py-3 px-4 text-right tabular-nums">{u.loyaltyPoints}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {state.contactMessages.length > 0 && (
              <div className="bg-[#FDFBF7] hairline-all p-6 space-y-4">
                <h2 className="font-serif-display text-2xl text-[#141312]">Recent Contact Messages</h2>
                <div className="divide-y divide-[#141312]/10">
                  {state.contactMessages.map((m) => (
                    <div key={m.id} className="py-3 space-y-1">
                      <p className="text-sm font-medium text-[#141312]">
                        {m.name} · <span className="text-xs font-normal text-[#5F5A52]">{m.email} · {m.topic}</span>
                      </p>
                      <p className="text-xs text-[#5F5A52]">{m.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
