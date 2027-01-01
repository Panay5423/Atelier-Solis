import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AboutPage } from './components/AboutPage';
import { AdminDashboard } from './components/AdminDashboard';
import { BookingPage } from './components/BookingPage';
import { ContactPage } from './components/ContactPage';
import { CustomerDashboard } from './components/CustomerDashboard';
import { Footer } from './components/Footer';
import { GalleryPage } from './components/GalleryPage';
import { HomePage } from './components/HomePage';
import { PageShell } from './components/MotionPrimitives';
import { Navbar } from './components/Navbar';
import { PackagesPage } from './components/PackagesPage';
import { ServicesPage } from './components/ServicesPage';
import { TeamPage } from './components/TeamPage';
import { SalonProvider, useSalon } from './context/SalonContext';
import type { PageRoute } from './types/salon';

function SalonAppShell() {
  const { toast, clearToast } = useSalon();
  const [route, setRoute] = useState<PageRoute>('home');
  const [bookingServiceId, setBookingServiceId] = useState<string | null>(null);
  const [bookingStylistId, setBookingStylistId] = useState<string | null>(null);
  const [bookingPackageId, setBookingPackageId] = useState<string | null>(null);
  const [selectedStylistId, setSelectedStylistId] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [route, selectedStylistId]);

  const navigate = (nextRoute: PageRoute) => {
    if (nextRoute !== 'booking') {
      setBookingServiceId(null);
      setBookingStylistId(null);
      setBookingPackageId(null);
    }
    if (nextRoute !== 'stylist') {
      setSelectedStylistId(null);
    }
    setRoute(nextRoute);
  };

  const handleBookService = (serviceId: string) => {
    setBookingServiceId(serviceId);
    setBookingPackageId(null);
    setBookingStylistId(null);
    setRoute('booking');
  };

  const handleBookPackage = (packageId: string) => {
    setBookingPackageId(packageId);
    setBookingServiceId(null);
    setBookingStylistId(null);
    setRoute('booking');
  };

  const handleBookWithStylist = (stylistId: string) => {
    setBookingStylistId(stylistId);
    setBookingServiceId(null);
    setBookingPackageId(null);
    setRoute('booking');
  };

  const handleViewStylist = (stylistId: string) => {
    setSelectedStylistId(stylistId);
    setRoute('stylist');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F5F0] text-[#1C1A18]">
      <Navbar currentRoute={route} onNavigate={navigate} />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          {route === 'home' && (
            <PageShell pageKey="home">
              <HomePage
                onNavigate={navigate}
                onBookService={handleBookService}
                onViewStylist={handleViewStylist}
                onBookPackage={handleBookPackage}
              />
            </PageShell>
          )}
          {route === 'services' && (
            <PageShell pageKey="services">
              <ServicesPage onBookService={handleBookService} />
            </PageShell>
          )}
          {(route === 'team' || route === 'stylist') && (
            <PageShell pageKey={selectedStylistId ? `stylist-${selectedStylistId}` : 'team'}>
              <TeamPage
                selectedStylistId={selectedStylistId}
                onSelectStylist={(id) => {
                  setSelectedStylistId(id);
                  setRoute(id ? 'stylist' : 'team');
                }}
                onBookWithStylist={handleBookWithStylist}
              />
            </PageShell>
          )}
          {route === 'booking' && (
            <PageShell pageKey={`booking-${bookingServiceId || ''}-${bookingPackageId || ''}-${bookingStylistId || ''}`}>
              <BookingPage
                initialServiceId={bookingServiceId}
                initialStylistId={bookingStylistId}
                initialPackageId={bookingPackageId}
                onNavigate={navigate}
              />
            </PageShell>
          )}
          {route === 'packages' && (
            <PageShell pageKey="packages">
              <PackagesPage onBookPackage={handleBookPackage} />
            </PageShell>
          )}
          {route === 'gallery' && (
            <PageShell pageKey="gallery">
              <GalleryPage />
            </PageShell>
          )}
          {route === 'about' && (
            <PageShell pageKey="about">
              <AboutPage onNavigate={navigate} />
            </PageShell>
          )}
          {route === 'contact' && (
            <PageShell pageKey="contact">
              <ContactPage />
            </PageShell>
          )}
          {route === 'account' && (
            <PageShell pageKey="account">
              <CustomerDashboard
                onNavigate={navigate}
                onBookWithStylist={handleBookWithStylist}
                onViewStylist={handleViewStylist}
              />
            </PageShell>
          )}
          {route === 'admin' && (
            <PageShell pageKey="admin">
              <AdminDashboard onNavigate={navigate} />
            </PageShell>
          )}
        </AnimatePresence>
      </main>

      {route !== 'admin' && <Footer onNavigate={navigate} />}

      {/* Subtle Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            role="status"
            aria-live="polite"
            className={`fixed bottom-6 right-6 z-50 px-5 py-3.5 shadow-xl flex items-center gap-4 text-sm ${
              toast.type === 'error'
                ? 'bg-[#9E2A2B] text-[#F8F5F0]'
                : 'bg-[#141312] text-[#F8F5F0]'
            }`}
          >
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={clearToast}
              aria-label="Dismiss notification"
              className="text-[#F8F5F0]/70 hover:text-[#F8F5F0] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SalonProvider>
        <SalonAppShell />
      </SalonProvider>
    </MotionConfig>
  );
}
