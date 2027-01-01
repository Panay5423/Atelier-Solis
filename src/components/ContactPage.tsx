import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useSalon } from '../context/SalonContext';

export function ContactPage() {
  const { submitContactMessage } = useSalon();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('General Inquiry');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!name.trim()) nextErrors.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) nextErrors.email = 'Enter a valid email address.';
    if (message.trim().length < 10) nextErrors.message = 'Please share a brief message (min. 10 characters).';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    submitContactMessage({ name: name.trim(), email: email.trim(), phone: phone.trim(), topic, message: message.trim() });
    setName('');
    setEmail('');
    setPhone('');
    setMessage('');
    setSent(true);
  };

  return (
    <div className="bg-[#F8F5F0] pt-28 pb-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-3xl mb-16">
          <p className="text-sm text-[#9A7A45] mb-3">Contact &amp; Location</p>
          <h1 className="font-serif-display text-5xl sm:text-6xl text-[#141312] leading-[1.05]">
            Visit our Indiranagar sanctuary
          </h1>
          <p className="mt-5 text-base text-[#5F5A52] leading-relaxed">
            Reach our concierge for private bridal consultations, group bookings, product inquiries, or bespoke gifting.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Contact Details + Architectural District Map */}
          <div className="lg:col-span-6 space-y-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pb-10 border-b border-[#141312]/12">
              <div className="space-y-2">
                <p className="inline-flex items-center gap-2 text-xs font-medium text-[#9A7A45]">
                  <MapPin className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Address
                </p>
                <p className="text-sm text-[#1C1A18] leading-relaxed">
                  418 12th Main Road, HAL 2nd Stage<br />
                  Indiranagar, Bengaluru 560038
                </p>
              </div>
              <div className="space-y-2">
                <p className="inline-flex items-center gap-2 text-xs font-medium text-[#9A7A45]">
                  <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Opening Hours
                </p>
                <p className="text-sm text-[#1C1A18] tabular-nums leading-relaxed">
                  Mon – Fri · 9:30 AM – 8:30 PM<br />
                  Sat – Sun · 9:00 AM – 9:00 PM
                </p>
              </div>
              <div className="space-y-2">
                <p className="inline-flex items-center gap-2 text-xs font-medium text-[#9A7A45]">
                  <Phone className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Phone
                </p>
                <a href="tel:+919845012345" className="text-sm text-[#1C1A18] hover:text-[#9A7A45] tabular-nums block">
                  +91 98450 12345
                </a>
              </div>
              <div className="space-y-2">
                <p className="inline-flex items-center gap-2 text-xs font-medium text-[#9A7A45]">
                  <Mail className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Email
                </p>
                <a href="mailto:concierge@ateliersolis.in" className="text-sm text-[#1C1A18] hover:text-[#9A7A45] block">
                  concierge@ateliersolis.in
                </a>
              </div>
            </div>

            {/* Direct WhatsApp Booking */}
            <div className="flex flex-wrap gap-4">
              <a
                href="https://wa.me/919845012345?text=Hello%20Atelier%20Solis%2C%20I%20would%20like%20to%20book%20an%20appointment."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#141312] text-[#F8F5F0] text-sm font-medium hover:bg-[#B4925A] hover:text-[#141312] transition-colors"
              >
                <MessageCircle className="w-4 h-4" strokeWidth={1.5} />
                Book via WhatsApp
              </a>
              <a
                href="https://maps.google.com/?q=12th+Main+Road+Indiranagar+Bengaluru"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 border border-[#141312]/25 text-[#141312] text-sm font-medium hover:border-[#141312] transition-colors"
              >
                Open in Google Maps
                <ExternalLink className="w-4 h-4" strokeWidth={1.5} />
              </a>
            </div>

            {/* Minimalist Architectural Street Map SVG */}
            <div className="bg-[#EFEAE1] hairline-all overflow-hidden">
              <div className="relative aspect-[16/10] w-full">
                <svg viewBox="0 0 640 400" className="w-full h-full" role="img" aria-label="Map showing Atelier Solis on 12th Main Road, Indiranagar">
                  <rect width="640" height="400" fill="#EFEAE1" />
                  {/* Subtle city blocks */}
                  <rect x="40" y="30" width="140" height="100" fill="#E5DDD0" />
                  <rect x="210" y="30" width="190" height="100" fill="#E5DDD0" />
                  <rect x="430" y="30" width="170" height="100" fill="#E5DDD0" />
                  <rect x="40" y="160" width="140" height="120" fill="#E5DDD0" />
                  <rect x="210" y="160" width="190" height="120" fill="#E5DDD0" />
                  <rect x="430" y="160" width="170" height="120" fill="#E5DDD0" />
                  <rect x="40" y="310" width="560" height="65" fill="#E5DDD0" />

                  {/* Roads */}
                  <line x1="0" y1="145" x2="640" y2="145" stroke="#FDFBF7" strokeWidth="14" />
                  <line x1="0" y1="295" x2="640" y2="295" stroke="#FDFBF7" strokeWidth="18" />
                  <line x1="195" y1="0" x2="195" y2="400" stroke="#FDFBF7" strokeWidth="14" />
                  <line x1="415" y1="0" x2="415" y2="400" stroke="#FDFBF7" strokeWidth="18" />

                  {/* Labels */}
                  <text x="200" y="128" fill="#5F5A52" fontSize="12" fontFamily="Plus Jakarta Sans, sans-serif">12th Main Road</text>
                  <text x="430" y="218" fill="#5F5A52" fontSize="12" fontFamily="Plus Jakarta Sans, sans-serif" transform="rotate(-90 430 218)">100 Feet Road</text>
                  <text x="65" y="300" fill="#5F5A52" fontSize="12" fontFamily="Plus Jakarta Sans, sans-serif">CMH Road · Metro Station (4 min walk)</text>

                  {/* Pin marker */}
                  <circle cx="305" cy="145" r="24" fill="#B4925A" fillOpacity="0.2" />
                  <circle cx="305" cy="145" r="9" fill="#141312" />
                  <circle cx="305" cy="145" r="3.5" fill="#D1B47E" />
                  <rect x="232" y="88" width="146" height="36" fill="#141312" />
                  <text x="305" y="110" textAnchor="middle" fill="#F8F5F0" fontSize="12" fontFamily="Cormorant Garamond, serif">
                    Atelier Solis Flagship
                  </text>
                </svg>
              </div>
              <div className="px-5 py-3 flex items-center justify-between text-xs text-[#5F5A52] border-t border-[#141312]/10">
                <span>Indiranagar · Valet parking available</span>
                <span className="tabular-nums">12.9719° N, 77.6412° E</span>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-6 bg-[#FDFBF7] hairline-all p-8 sm:p-10">
            <h2 className="font-serif-display text-3xl text-[#141312] mb-2">Write to our concierge</h2>
            <p className="text-sm text-[#5F5A52] mb-8">
              We respond to all messages within two business hours.
            </p>

            {sent && (
              <div className="mb-6 p-4 bg-[#EFEAE1] text-sm text-[#141312]">
                Thank you for reaching out. Your note has been logged and our concierge team will contact you shortly.
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div>
                <label htmlFor="contact-name" className="block text-xs font-medium text-[#1C1A18] mb-1.5">
                  Full Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 bg-[#F8F5F0] border border-[#141312]/15 text-sm text-[#1C1A18] focus:border-[#B4925A] focus:outline-none"
                  placeholder="Your name"
                />
                {errors.name && <p className="text-xs text-[#9E2A2B] mt-1">{errors.name}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-medium text-[#1C1A18] mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 bg-[#F8F5F0] border border-[#141312]/15 text-sm text-[#1C1A18] focus:border-[#B4925A] focus:outline-none"
                    placeholder="you@example.com"
                  />
                  {errors.email && <p className="text-xs text-[#9E2A2B] mt-1">{errors.email}</p>}
                </div>
                <div>
                  <label htmlFor="contact-phone" className="block text-xs font-medium text-[#1C1A18] mb-1.5">
                    Phone Number
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-3 bg-[#F8F5F0] border border-[#141312]/15 text-sm text-[#1C1A18] focus:border-[#B4925A] focus:outline-none"
                    placeholder="+91 98450 00000"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-topic" className="block text-xs font-medium text-[#1C1A18] mb-1.5">
                  Inquiry Topic
                </label>
                <select
                  id="contact-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-4 py-3 bg-[#F8F5F0] border border-[#141312]/15 text-sm text-[#1C1A18] focus:border-[#B4925A] focus:outline-none"
                >
                  <option>General Inquiry</option>
                  <option>Bridal &amp; Event Consultation</option>
                  <option>Membership &amp; Packages</option>
                  <option>Private Couple Suite</option>
                </select>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-medium text-[#1C1A18] mb-1.5">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-4 py-3 bg-[#F8F5F0] border border-[#141312]/15 text-sm text-[#1C1A18] focus:border-[#B4925A] focus:outline-none resize-none"
                  placeholder="Tell us how we can assist..."
                />
                {errors.message && <p className="text-xs text-[#9E2A2B] mt-1">{errors.message}</p>}
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-[#141312] text-[#F8F5F0] text-sm font-medium hover:bg-[#B4925A] hover:text-[#141312] transition-colors cursor-pointer"
              >
                Send Message
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
