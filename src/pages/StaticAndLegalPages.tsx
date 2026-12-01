import React, { useState } from 'react';
import { CheckCircle2, Send, Compass, ArrowLeft, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GENERATED_IMAGES } from '../data/omanData';
import { ResilientImage } from '../components/ResilientImage';

// ============================================================================
// ROUTE 17: ABOUT OMAN (/about)
// ============================================================================
export const AboutOmanPage: React.FC = () => {
  const { navigate } = useApp();

  return (
    <div className="min-h-screen bg-[#F9F7F2] py-10 sm:py-12 px-4 sm:px-6 lg:px-12">
      <div className="max-w-5xl mx-auto space-y-12">
        <div className="space-y-3 border-b border-[#E2DBD0] pb-6">
          <p className="text-xs font-semibold text-[#0F766E]">
            Heritage, Geography & Hospitality
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#0B2538]">
            About the Sultanate of Oman
          </h1>
          <p className="text-base text-[#4E5D6C] max-w-3xl leading-relaxed">
            Occupying the southeastern coast of the Arabian Peninsula where the Persian Gulf meets the Arabian Sea, the Sultanate of Oman is one of the oldest independent nations in the Arab world.
          </p>
        </div>

        <div className="h-80 rounded-xl overflow-hidden border border-[#E2DBD0]">
          <ResilientImage
            src={GENERATED_IMAGES.nizwaFort}
            alt="Historic Nizwa Fort in Oman"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-xl bg-white border border-[#E2DBD0] space-y-2">
            <div className="text-xs font-semibold text-[#0F766E]">
              01. Architectural Harmony
            </div>
            <h2 className="font-display text-2xl font-semibold text-[#0B2538]">
              Preserving Identity
            </h2>
            <p className="text-xs text-[#4E5D6C] leading-relaxed">
              Oman deliberately eschews glass megatowers in favor of traditional low-rise whitewashed stone architecture, crenellated forts, carved wooden doors, and UNESCO-listed aflaj water channels dating back over 1,500 years.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-white border border-[#E2DBD0] space-y-2">
            <div className="text-xs font-semibold text-[#0F766E]">
              02. Dramatic Topographies
            </div>
            <h2 className="font-display text-2xl font-semibold text-[#0B2538]">
              Canyons to Monsoons
            </h2>
            <p className="text-xs text-[#4E5D6C] leading-relaxed">
              Within a single journey, travelers can ascend 3,000-meter limestone peaks in the Al Hajar range, swim through emerald freshwater wadis, camp across the longitudinal dunes of Wahiba Sands, and witness the green Khareef monsoon in Dhofar.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-white border border-[#E2DBD0] space-y-2">
            <div className="text-xs font-semibold text-[#0F766E]">
              03. Living Hospitality
            </div>
            <h2 className="font-display text-2xl font-semibold text-[#0B2538]">
              Kahwa & Dates
            </h2>
            <p className="text-xs text-[#4E5D6C] leading-relaxed">
              Omani hospitality is rooted in welcoming guests with kahwa (coffee infused with cardamom, rosewater, and saffron), fresh dates, and burning Hojari frankincense harvested from the Boswellia sacra trees of southern Oman.
            </p>
          </div>
        </div>

        <div className="p-8 rounded-xl bg-[#0B2538] text-[#F9F7F2] flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1">
            <h3 className="font-display text-2xl font-semibold text-white">
              Ready to Design Your Oman Route?
            </h3>
            <p className="text-xs text-[#D0D9E0]">
              Explore living traditions of Razha dance, Shuwa feasts, Salalah coconuts, or use our 5-step Trip Planner.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                navigate('/');
                setTimeout(() => {
                  const el = document.getElementById('more-about-oman');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }, 150);
              }}
              className="px-5 py-3 rounded-lg bg-[#0F766E] text-white text-xs font-semibold hover:bg-[#0c5c56] shrink-0 cursor-pointer flex items-center gap-1.5 transition-colors"
            >
              <span>Living Traditions & Culture</span>
              <Sparkles className="w-3.5 h-3.5 text-[#FDE047]" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/planner')}
              className="px-5 py-3 rounded-lg bg-[#B8863B] text-white text-xs font-semibold hover:bg-[#a1732f] shrink-0 cursor-pointer transition-colors"
            >
              Start Trip Planner
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// ROUTE 18: CONTACT PAGE (/contact)
// ============================================================================
export const ContactPage: React.FC = () => {
  const { showToast } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Custom Itinerary Consultation');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [referenceId, setReferenceId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.includes('@') || !message.trim()) {
      showToast('Please complete all required fields with a valid email.', 'warning');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, topic, message }),
      });
      const data = await res.json();
      setLoading(false);
      if (res.ok && data.success) {
        setReferenceId(data.referenceId);
        setSubmitted(true);
        showToast(`Inquiry logged (${data.referenceId})`, 'success');
      } else {
        showToast(data.error || 'Failed to submit inquiry.', 'warning');
      }
    } catch {
      setLoading(false);
      showToast('Network error while submitting inquiry. Please try again.', 'warning');
    }
  };

  return (
    <div className="min-h-screen bg-[#F9F7F2] py-10 sm:py-12 px-4 sm:px-6 lg:px-12">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="border-b border-[#E2DBD0] pb-6">
          <p className="text-xs font-semibold text-[#0F766E]">
            Traveler Support & Operator Inquiries
          </p>
          <h1 className="font-display text-4xl font-semibold text-[#0B2538]">
            Contact OMAN — Beyond the Ordinary
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 bg-[#0B2538] text-[#F9F7F2] rounded-xl p-6 space-y-4 text-xs">
            <h2 className="font-display text-2xl font-semibold text-white">
              Muscat Planning Desk
            </h2>
            <p className="text-[#D0D9E0] leading-relaxed">
              Have a question about 4WD checkpoints on Jebel Akhdar, Daymaniyat marine permits, or customizing a group itinerary? Send us a note.
            </p>
            <div className="space-y-2 pt-2 border-t border-white/15 font-mono-tabular">
              <div>Location: Mutrah Corniche, Muscat, Oman</div>
              <div>Hours: Sun–Thu 08:00–18:00 GST (UTC+4)</div>
              <div>Emergency Royal Oman Police: 9999</div>
            </div>
          </div>

          <div className="md:col-span-7 bg-white border border-[#E2DBD0] rounded-xl p-6">
            {submitted ? (
              <div className="py-10 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-[#0F766E] mx-auto" />
                <h3 className="font-display text-2xl font-semibold text-[#0B2538]">
                  Inquiry Received
                </h3>
                {referenceId && (
                  <div className="inline-block px-3 py-1 bg-[#F1ECE1] text-[#0B2538] rounded-md text-xs font-mono font-semibold">
                    Reference: {referenceId}
                  </div>
                )}
                <p className="text-xs text-[#4E5D6C] max-w-sm mx-auto">
                  Thank you, {name}. Your inquiry regarding <strong>{topic}</strong> has been logged by our Muscat planning desk. We will review your travel requirements and contact you at {email}.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setMessage('');
                    setReferenceId(null);
                  }}
                  className="px-4 py-2 rounded-lg bg-[#0B2538] text-white text-xs font-semibold cursor-pointer hover:bg-[#0F766E]"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-[#0B2538] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9F7F2] border border-[#E2DBD0]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#0B2538] mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9F7F2] border border-[#E2DBD0]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#0B2538] mb-1">
                    Inquiry Topic
                  </label>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9F7F2] border border-[#E2DBD0]"
                  >
                    <option>Custom Itinerary Consultation</option>
                    <option>4x4 Rental & Mountain Checkpoint Advice</option>
                    <option>Desert Camp & Resort Availability</option>
                    <option>Data Verification Feedback</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#0B2538] mb-1">
                    Message
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us your travel dates, party size, and questions..."
                    className="w-full p-3.5 rounded-lg bg-[#F9F7F2] border border-[#E2DBD0]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-lg bg-[#0B2538] text-white font-semibold hover:bg-[#0F766E] flex items-center gap-2 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Inquiry</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// ROUTE 19: PRIVACY POLICY (/privacy)
// ============================================================================
export const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F9F7F2] py-10 sm:py-12 px-4 sm:px-6 lg:px-12">
      <div className="max-w-3xl mx-auto bg-white border border-[#E2DBD0] rounded-xl p-8 space-y-6 text-xs leading-relaxed text-[#4E5D6C]">
        <div className="border-b border-[#E2DBD0] pb-4">
          <p className="text-[#0F766E] font-semibold">Legal & Data Protection</p>
          <h1 className="font-display text-3xl font-semibold text-[#0B2538]">
            Privacy Policy
          </h1>
          <p className="mt-1">Last updated: October 2026</p>
        </div>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-[#0B2538]">
            1. Private Trip & Profile Isolation
          </h2>
          <p>
            OMAN — Beyond the Ordinary stores your itineraries, travel dates, budget estimates, and saved places strictly for your personal trip planning. Authenticated user records are isolated by user ID so that no other user can read, modify, or delete your private trips.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-[#0B2538]">
            2. Guest Mode Local Storage Fallback
          </h2>
          <p>
            When browsing without signing in, your draft trips and saved favorites are stored locally in your browser’s `localStorage` as a guest-mode convenience. Signing in syncs your data with the application backend.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-[#0B2538]">
            3. Server-Side API Security
          </h2>
          <p>
            All AI Travel Concierge requests and meteorological lookups are proxied through our server-side endpoints (`/api/*`). Private API keys are never exposed to client-side browser code.
          </p>
        </section>
      </div>
    </div>
  );
};

// ============================================================================
// ROUTE 20: TERMS & CONDITIONS (/terms)
// ============================================================================
export const TermsPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F9F7F2] py-10 sm:py-12 px-4 sm:px-6 lg:px-12">
      <div className="max-w-3xl mx-auto bg-white border border-[#E2DBD0] rounded-xl p-8 space-y-6 text-xs leading-relaxed text-[#4E5D6C]">
        <div className="border-b border-[#E2DBD0] pb-4">
          <p className="text-[#0F766E] font-semibold">Terms of Service</p>
          <h1 className="font-display text-3xl font-semibold text-[#0B2538]">
            Terms & Conditions
          </h1>
          <p className="mt-1">Effective Date: October 2026</p>
        </div>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-[#0B2538]">
            1. Travel Information & Safety Disclaimer
          </h2>
          <p>
            Destination descriptions, coordinates, and driving time estimates are provided for planning purposes. Mountain canyons (wadis) and desert tracks in the Sultanate of Oman carry inherent environmental hazards, including sudden flash floods during rainfall. Always obey Royal Oman Police checkpoints and Civil Defence advisories.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-[#0B2538]">
            2. Indicative OMR Budgets & Rates
          </h2>
          <p>
            Accommodation, activity, and budget figures in Omani Rials (OMR) and converted currencies are indicative planning estimates, not binding commercial quotes or live inventory reservations.
          </p>
        </section>
      </div>
    </div>
  );
};

// ============================================================================
// ROUTE 21: NOT FOUND PAGE (*)
// ============================================================================
export const NotFoundPage: React.FC = () => {
  const { navigate } = useApp();

  return (
    <div className="min-h-[75vh] bg-[#F9F7F2] flex items-center justify-center px-6 py-20">
      <div className="max-w-md w-full bg-white border border-[#E2DBD0] rounded-xl p-8 text-center space-y-4">
        <Compass className="w-10 h-10 text-[#B8863B] mx-auto" />
        <p className="text-xs font-mono-tabular text-[#0F766E]">
          404 · Uncharted Desert Track
        </p>
        <h1 className="font-display text-3xl font-semibold text-[#0B2538]">
          Page Not Found
        </h1>
        <p className="text-xs text-[#4E5D6C] leading-relaxed">
          The route you requested does not match an active destination or itinerary in our Sultanate atlas.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-4 py-2.5 rounded-lg bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return Home</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/destinations')}
            className="px-4 py-2.5 rounded-lg bg-[#F1ECE1] text-[#0B2538] text-xs font-semibold hover:bg-[#E2DBD0] cursor-pointer"
          >
            Explore Destinations
          </button>
        </div>
      </div>
    </div>
  );
};
