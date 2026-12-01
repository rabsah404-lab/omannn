import React from 'react';
import { useApp } from '../context/AppContext';
import { DESTINATIONS } from '../data/omanData';

export const Footer: React.FC = () => {
  const { navigate } = useApp();

  return (
    <footer className="bg-[#0B2538] text-[#F9F7F2] border-t border-white/10 no-print">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-white/10">
          {/* Column 1: Brand & Sultanate Ethos */}
          <div className="lg:col-span-2 space-y-4">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigate('/');
              }}
              className="font-display text-3xl font-semibold tracking-tight text-white inline-block"
            >
              OMAN — Beyond the Ordinary
            </a>
            <p className="text-sm text-[#D0D9E0] max-w-md leading-relaxed">
              Curated destination intelligence, verified geographic coordinates, realistic 4x4 route planning, and transparent Omani Rial (OMR) budgeting across the Sultanate of Oman.
            </p>
            <div className="text-xs text-[#B8863B] flex flex-wrap items-center gap-2 pt-1">
              <span>Sultanate of Oman</span>
              <span aria-hidden="true">·</span>
              <span>Emergency Services: 9999</span>
              <span aria-hidden="true">·</span>
              <span>Currency: Omani Rial (OMR)</span>
            </div>
          </div>

          {/* Column 2: Destinations */}
          <div>
            <h3 className="text-sm font-semibold text-white tracking-wide mb-4">
              Featured Destinations
            </h3>
            <ul className="space-y-2.5 text-sm text-[#D0D9E0]">
              {DESTINATIONS.slice(0, 6).map((dest) => (
                <li key={dest.id}>
                  <a
                    href={`/destinations/${dest.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(`/destinations/${dest.slug}`);
                    }}
                    className="hover:text-[#B8863B] transition-colors"
                  >
                    {dest.name}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="/destinations"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/destinations');
                  }}
                  className="text-[#B8863B] hover:underline font-medium"
                >
                  View all 14 destinations →
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Travel Planning */}
          <div>
            <h3 className="text-sm font-semibold text-white tracking-wide mb-4">
              Travel Planning
            </h3>
            <ul className="space-y-2.5 text-sm text-[#D0D9E0]">
              <li>
                <a
                  href="/planner"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/planner');
                  }}
                  className="hover:text-[#B8863B] transition-colors"
                >
                  Smart Trip Planner Wizard
                </a>
              </li>
              <li>
                <a
                  href="/itineraries"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/itineraries');
                  }}
                  className="hover:text-[#B8863B] transition-colors"
                >
                  Sample Omani Itineraries
                </a>
              </li>
              <li>
                <a
                  href="/experiences"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/experiences');
                  }}
                  className="hover:text-[#B8863B] transition-colors"
                >
                  Experiences & Activities
                </a>
              </li>
              <li>
                <a
                  href="/accommodations"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/accommodations');
                  }}
                  className="hover:text-[#B8863B] transition-colors"
                >
                  Accommodations & Camps
                </a>
              </li>
              <li>
                <a
                  href="/map"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/map');
                  }}
                  className="hover:text-[#B8863B] transition-colors"
                >
                  Interactive Map Explorer
                </a>
              </li>
              <li>
                <a
                  href="/weather-guide"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/weather-guide');
                  }}
                  className="hover:text-[#B8863B] transition-colors"
                >
                  Weather & Practical Etiquette
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Account & Heritage Info */}
          <div>
            <h3 className="text-sm font-semibold text-white tracking-wide mb-4">
              Account & Resources
            </h3>
            <ul className="space-y-2.5 text-sm text-[#D0D9E0]">
              <li>
                <a
                  href="/dashboard"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/dashboard');
                  }}
                  className="hover:text-[#B8863B] transition-colors"
                >
                  Personal Travel Dashboard
                </a>
              </li>
              <li>
                <a
                  href="/saved"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/saved');
                  }}
                  className="hover:text-[#B8863B] transition-colors"
                >
                  Saved Places & Favorites
                </a>
              </li>
              <li>
                <a
                  href="/profile"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/profile');
                  }}
                  className="hover:text-[#B8863B] transition-colors"
                >
                  Profile Settings
                </a>
              </li>
              <li>
                <a
                  href="/about"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/about');
                  }}
                  className="hover:text-[#B8863B] transition-colors"
                >
                  About Oman
                </a>
              </li>
              <li>
                <a
                  href="/contact"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/contact');
                  }}
                  className="hover:text-[#B8863B] transition-colors"
                >
                  Contact & Inquiry Desk
                </a>
              </li>
              <li>
                <a
                  href="/login"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/login');
                  }}
                  className="hover:text-[#B8863B] transition-colors"
                >
                  Traveler Sign In / Register
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Social Row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9FB0BE]">
          <p>© {new Date().getFullYear()} OMAN — Beyond the Ordinary. Crafted for authentic exploration of the Sultanate.</p>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href="/privacy"
              onClick={(e) => {
                e.preventDefault();
                navigate('/privacy');
              }}
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="/terms"
              onClick={(e) => {
                e.preventDefault();
                navigate('/terms');
              }}
              className="hover:text-white transition-colors"
            >
              Terms & Conditions
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="https://experienceoman.om"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              Official Ministry Portal ↗
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
