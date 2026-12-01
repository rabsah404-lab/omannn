import React, { useEffect } from 'react';
import { X, CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { AiConciergeDrawer } from './components/AiConciergeDrawer';
import { SultanateSoundscapes } from './components/SultanateSoundscapes';
import { TravelDnaQuizModal } from './components/TravelDnaQuizModal';
import { GoldenHourSimulatorModal } from './components/GoldenHourSimulatorModal';
import { PackingChecklistModal } from './components/PackingChecklistModal';
import { OmanCostCalculatorModal } from './components/OmanCostCalculatorModal';
import { HomePage } from './pages/HomePage';
import { DestinationsPage } from './pages/DestinationsPage';
import { DestinationDetailPage } from './pages/DestinationDetailPage';
import { ExperiencesPage } from './pages/ExperiencesPage';
import { AccommodationsPage } from './pages/AccommodationsPage';
import { ItinerariesPage } from './pages/ItinerariesPage';
import { InteractiveMapPage } from './pages/InteractiveMapPage';
import { TripPlannerPage } from './pages/TripPlannerPage';
import { TripDetailsPage } from './pages/TripDetailsPage';
import { WeatherAndGuidePage } from './pages/WeatherAndGuidePage';
import { LoginPage, SignupPage } from './pages/AuthPages';
import {
  UserDashboardPage,
  SavedPlacesPage,
  ProfileSettingsPage,
} from './pages/DashboardAndProfilePages';
import {
  AboutOmanPage,
  ContactPage,
  PrivacyPolicyPage,
  TermsPage,
  NotFoundPage,
} from './pages/StaticAndLegalPages';
import { DESTINATIONS } from './data/omanData';

const AppRouter: React.FC = () => {
  const {
    currentPath,
    toasts,
    dismissToast,
    isQuizOpen,
    setIsQuizOpen,
    isSimulatorOpen,
    setIsSimulatorOpen,
    isPackingOpen,
    setIsPackingOpen,
    isCostCalcOpen,
    setIsCostCalcOpen,
  } = useApp();

  // Strip query parameters when matching routes
  const cleanPath = currentPath.split('?')[0].replace(/\/+$/, '') || '/';

  // Dynamic SEO Page Title updates
  useEffect(() => {
    let pageTitle = 'OMAN — Beyond the Ordinary | Travel Planner & Explorer';
    if (cleanPath === '/destinations') {
      pageTitle = 'Explore Destinations | OMAN — Beyond the Ordinary';
    } else if (cleanPath.startsWith('/destinations/')) {
      const slug = cleanPath.replace('/destinations/', '');
      const dest = DESTINATIONS.find((d) => d.slug === slug || d.id === slug);
      if (dest) pageTitle = `${dest.name} Travel Guide | OMAN — Beyond the Ordinary`;
    } else if (cleanPath === '/experiences') {
      pageTitle = 'Experiences & Activities | OMAN — Beyond the Ordinary';
    } else if (cleanPath === '/accommodations') {
      pageTitle = 'Luxury Stays & Desert Camps | OMAN — Beyond the Ordinary';
    } else if (cleanPath === '/itineraries') {
      pageTitle = 'Sample Omani Itineraries | OMAN — Beyond the Ordinary';
    } else if (cleanPath === '/planner' || cleanPath.startsWith('/planner/edit/')) {
      pageTitle = 'Smart Trip Planner | OMAN — Beyond the Ordinary';
    } else if (cleanPath.startsWith('/trips/')) {
      pageTitle = 'Trip Dossier & Budget | OMAN — Beyond the Ordinary';
    } else if (cleanPath === '/map') {
      pageTitle = 'Interactive Map Explorer | OMAN — Beyond the Ordinary';
    } else if (cleanPath === '/weather-guide') {
      pageTitle = 'Weather & Practical Guide | OMAN — Beyond the Ordinary';
    } else if (cleanPath === '/dashboard') {
      pageTitle = 'Personal Travel Dashboard | OMAN — Beyond the Ordinary';
    } else if (cleanPath === '/saved') {
      pageTitle = 'Saved Places | OMAN — Beyond the Ordinary';
    }
    document.title = pageTitle;
  }, [cleanPath]);

  const renderPage = () => {
    // 1. Home
    if (cleanPath === '/') return <HomePage />;
    // 2. Explore destinations
    if (cleanPath === '/destinations') return <DestinationsPage />;
    // 3. Destination details
    if (cleanPath.startsWith('/destinations/')) {
      const slug = cleanPath.replace('/destinations/', '');
      return <DestinationDetailPage slug={slug} />;
    }
    // 4. Experiences and activities
    if (cleanPath === '/experiences') return <ExperiencesPage />;
    // 5. Accommodation discovery
    if (cleanPath === '/accommodations') return <AccommodationsPage />;
    // 6. Itinerary inspiration
    if (cleanPath === '/itineraries') return <ItinerariesPage />;
    // 7. Create a trip
    if (cleanPath === '/planner') return <TripPlannerPage />;
    // 8. Edit a trip
    if (cleanPath.startsWith('/planner/edit/')) {
      const tripId = cleanPath.replace('/planner/edit/', '');
      return <TripPlannerPage editTripId={tripId} />;
    }
    // 9. Trip details
    if (cleanPath.startsWith('/trips/')) {
      const tripId = cleanPath.replace('/trips/', '');
      return <TripDetailsPage tripId={tripId} />;
    }
    // 10. Interactive map
    if (cleanPath === '/map') return <InteractiveMapPage />;
    // 11. Weather and travel guide
    if (cleanPath === '/weather-guide') return <WeatherAndGuidePage />;
    // 12. Login
    if (cleanPath === '/login') return <LoginPage />;
    // 13. Sign up
    if (cleanPath === '/signup') return <SignupPage />;
    // 14. User dashboard
    if (cleanPath === '/dashboard') return <UserDashboardPage />;
    // 15. Saved places
    if (cleanPath === '/saved') return <SavedPlacesPage />;
    // 16. Profile settings
    if (cleanPath === '/profile') return <ProfileSettingsPage />;
    // 17. About Oman
    if (cleanPath === '/about') return <AboutOmanPage />;
    // 18. Contact
    if (cleanPath === '/contact') return <ContactPage />;
    // 19. Privacy policy
    if (cleanPath === '/privacy') return <PrivacyPolicyPage />;
    // 20. Terms and conditions
    if (cleanPath === '/terms') return <TermsPage />;
    // 21. Not-found page
    return <NotFoundPage />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F7F2] text-[#18222B]">
      <Navbar />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
      <GlobalSearchModal />
      <AiConciergeDrawer />
      <SultanateSoundscapes />

      {/* Interactive Travel Experience Modals */}
      <TravelDnaQuizModal
        isOpen={isQuizOpen}
        onClose={() => setIsQuizOpen(false)}
      />
      <GoldenHourSimulatorModal
        isOpen={isSimulatorOpen}
        onClose={() => setIsSimulatorOpen(false)}
      />
      <PackingChecklistModal
        isOpen={isPackingOpen}
        onClose={() => setIsPackingOpen(false)}
      />
      <OmanCostCalculatorModal
        isOpen={isCostCalcOpen}
        onClose={() => setIsCostCalcOpen(false)}
      />

      {/* Accessible Toast Notifications */}
      {toasts.length > 0 && (
        <div
          className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full px-4 no-print"
          aria-live="polite"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className="p-3.5 rounded-xl bg-[#0B2538] text-[#F9F7F2] border border-white/15 shadow-xl flex items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-center gap-2">
                {t.type === 'success' && (
                  <CheckCircle2 className="w-4 h-4 text-[#2DD4BF] shrink-0" />
                )}
                {t.type === 'info' && (
                  <Info className="w-4 h-4 text-[#B8863B] shrink-0" />
                )}
                {t.type === 'warning' && (
                  <AlertTriangle className="w-4 h-4 text-[#FBBF24] shrink-0" />
                )}
                <span>{t.text}</span>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                className="text-[#D0D9E0] hover:text-white cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppRouter />
      </AppProvider>
    </ErrorBoundary>
  );
}

export default App;
