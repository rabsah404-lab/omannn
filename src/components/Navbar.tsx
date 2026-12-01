import React, { useState, useEffect, useRef } from 'react';
import {
  Menu,
  X,
  Search,
  Sparkles,
  LogOut,
  User,
  ChevronDown,
  Compass,
  Sun,
  Luggage,
  Calculator,
  CloudSun,
  Map,
  Briefcase,
  Heart,
  Home,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CurrencyCode } from '../types/travel';

export const Navbar: React.FC = () => {
  const {
    currentPath,
    navigate,
    user,
    isAuthenticated,
    trips,
    favorites,
    selectedRegionIds,
    logout,
    currency,
    setCurrency,
    setIsSearchOpen,
    setIsConciergeOpen,
    setIsQuizOpen,
    setIsSimulatorOpen,
    setIsPackingOpen,
    setIsCostCalcOpen,
  } = useApp();

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const toolsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setToolsOpen(false);
  }, [currentPath]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (toolsRef.current && !toolsRef.current.contains(e.target as Node)) {
        setToolsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isHeroTransparent = currentPath === '/' && !scrolled;
  const savedTotalCount = trips.length + selectedRegionIds.length;

  const primaryTabs = [
    { label: 'Explore Oman', path: '/destinations' },
    { label: 'Plan Trip', path: '/planner' },
    {
      label: 'My Saved Trip',
      path: '/dashboard',
      badge: savedTotalCount > 0 ? savedTotalCount : undefined,
    },
  ];

  const secondaryRoutes = [
    { label: 'Experiences & Activities', path: '/experiences', icon: Sparkles },
    { label: 'Stays & Desert Camps', path: '/accommodations', icon: Compass },
    { label: 'Interactive Map', path: '/map', icon: Map },
    { label: 'Weather & Safety Guide', path: '/weather-guide', icon: CloudSun },
    { label: 'Saved Bookmarks', path: '/saved', icon: Heart },
  ];

  const utilityTools = [
    {
      label: 'AI Travel Concierge',
      icon: Sparkles,
      action: () => setIsConciergeOpen(true),
    },
    {
      label: 'Travel DNA Quiz',
      icon: Compass,
      action: () => setIsQuizOpen(true),
    },
    {
      label: '360° Light Simulator',
      icon: Sun,
      action: () => setIsSimulatorOpen(true),
    },
    {
      label: 'Packing Checklist',
      icon: Luggage,
      action: () => setIsPackingOpen(true),
    },
    {
      label: 'OMR Budget Calculator',
      icon: Calculator,
      action: () => setIsCostCalcOpen(true),
    },
  ];

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 no-print ${
        isHeroTransparent
          ? 'bg-[#0B2538]/95 text-[#F9F7F2] border-b border-white/15 backdrop-blur-md'
          : 'bg-[#F9F7F2]/95 text-[#18222B] border-b border-[#E2DBD0] backdrop-blur-md'
      }`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-12 py-3.5">
        {/* Zone 1: Clean Brand Wordmark (Welcome Home Link) */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
          }}
          aria-label="OMAN — Back to Welcome Page"
          title="Back to Oman Welcome Page"
          className={`group flex items-center gap-2 whitespace-nowrap shrink-0 px-2 py-1 -ml-2 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-[#0F766E] ${
            isHeroTransparent ? 'hover:bg-white/10' : 'hover:bg-[#F1ECE1]'
          }`}
        >
          <span className="font-display text-2xl font-semibold tracking-tight">
            OMAN
          </span>
          <span
            className={`hidden sm:inline-flex items-center gap-1 text-[11px] font-medium pl-2 border-l ${
              isHeroTransparent
                ? 'border-white/25 text-[#E8D5B5]'
                : 'border-[#DED6C6] text-[#4E5D6C]'
            }`}
          >
            <Home className="w-3 h-3" />
            <span>Welcome</span>
          </span>
        </a>

        {/* Zone 2: Simple, Clear Top Navigation Tabs */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {primaryTabs.map((tab) => {
            const isActive =
              currentPath === tab.path ||
              (tab.path !== '/' && currentPath.startsWith(tab.path));
            return (
              <a
                key={tab.path}
                href={tab.path}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(tab.path);
                }}
                className={`whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors duration-150 flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-[#0F766E] ${
                  isActive
                    ? isHeroTransparent
                      ? 'border-[#B8863B] text-white font-semibold'
                      : 'border-[#0F766E] text-[#0B2538] font-semibold'
                    : isHeroTransparent
                    ? 'border-transparent text-[#F9F7F2]/85 hover:text-white hover:border-white/50'
                    : 'border-transparent text-[#4E5D6C] hover:text-[#18222B] hover:border-[#18222B]/30'
                }`}
              >
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span
                    className={`px-1.5 py-0.5 text-[11px] font-mono-tabular rounded-md font-semibold ${
                      isHeroTransparent
                        ? 'bg-white/15 text-[#FDE68A]'
                        : 'bg-[#F1ECE1] text-[#0F766E]'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </a>
            );
          })}

          {/* Compact More & Tools Popover */}
          <div className="relative" ref={toolsRef}>
            <button
              type="button"
              onClick={() => setToolsOpen((prev) => !prev)}
              aria-expanded={toolsOpen}
              className={`flex items-center gap-1 py-1.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                isHeroTransparent
                  ? 'text-[#F9F7F2]/85 hover:text-white'
                  : 'text-[#4E5D6C] hover:text-[#18222B]'
              }`}
            >
              <span>Guides & Tools</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  toolsOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {toolsOpen && (
              <div
                role="menu"
                className="absolute left-0 mt-2.5 w-72 bg-white text-[#18222B] border border-[#E2DBD0] rounded-xl shadow-xl p-2 z-50 space-y-2"
              >
                <div className="px-2.5 pt-1 text-[11px] font-semibold text-[#4E5D6C] uppercase tracking-wider">
                  Explore & Maps
                </div>
                <div className="space-y-0.5">
                  {secondaryRoutes.map((r) => {
                    const Icon = r.icon;
                    return (
                      <button
                        key={r.path}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setToolsOpen(false);
                          navigate(r.path);
                        }}
                        className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[#F9F7F2] flex items-center justify-between text-xs font-medium text-[#0B2538] cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <Icon className="w-3.5 h-3.5 text-[#0F766E]" />
                          <span>{r.label}</span>
                        </span>
                        {r.path === '/saved' && favorites.length > 0 && (
                          <span className="font-mono-tabular text-[11px] text-[#4E5D6C]">
                            {favorites.length}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="border-t border-[#E2DBD0] pt-2 px-2.5 text-[11px] font-semibold text-[#4E5D6C] uppercase tracking-wider">
                  Traveler Tools
                </div>
                <div className="space-y-0.5">
                  {utilityTools.map((tool) => {
                    const Icon = tool.icon;
                    return (
                      <button
                        key={tool.label}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setToolsOpen(false);
                          tool.action();
                        }}
                        className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[#F9F7F2] flex items-center gap-2 text-xs font-medium text-[#0B2538] cursor-pointer"
                      >
                        <Icon className="w-3.5 h-3.5 text-[#B8863B]" />
                        <span>{tool.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="border-t border-[#E2DBD0] pt-2 px-2.5 pb-1 flex items-center justify-between text-xs">
                  <span className="text-[#4E5D6C] font-medium">Currency</span>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                    aria-label="Select display currency"
                    className="bg-[#F9F7F2] border border-[#DED6C6] rounded-md px-2 py-1 font-mono-tabular font-semibold text-[#0B2538] cursor-pointer"
                  >
                    <option value="OMR">OMR</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                    <option value="AED">AED</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Zone 3: Search, Auth / Sign Out & Mobile Drawer Button */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            aria-label="Search Oman"
            className={`p-2.5 min-w-[40px] min-h-[40px] rounded-lg transition-colors cursor-pointer flex items-center justify-center ${
              isHeroTransparent
                ? 'bg-white/10 text-white hover:bg-white/20'
                : 'bg-white border border-[#E2DBD0] text-[#0B2538] hover:bg-[#F1ECE1]'
            }`}
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setIsConciergeOpen(true)}
            className={`hidden sm:flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              isHeroTransparent
                ? 'bg-[#0F766E] text-white hover:bg-[#115e59]'
                : 'bg-[#0F766E] text-white hover:bg-[#0B2538]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FDE047]" />
            <span>AI Guide</span>
          </button>

          {isAuthenticated && user ? (
            <div className="hidden md:flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate('/profile')}
                className={`px-3 py-2 min-h-[40px] rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  isHeroTransparent
                    ? 'bg-white/10 text-white hover:bg-white/20'
                    : 'bg-white border border-[#E2DBD0] text-[#0B2538] hover:bg-[#F1ECE1]'
                }`}
              >
                <User className="w-3.5 h-3.5 text-[#B8863B]" />
                <span className="max-w-[96px] truncate">
                  {user.fullName.split(' ')[0]}
                </span>
              </button>
              <button
                type="button"
                onClick={() => logout()}
                className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  isHeroTransparent
                    ? 'bg-[#B8863B] text-white hover:bg-[#a1732f]'
                    : 'bg-[#0B2538] text-white hover:bg-[#9A3412]'
                }`}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/login')}
              className={`px-4 py-2 min-h-[40px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                isHeroTransparent
                  ? 'bg-[#B8863B] text-white hover:bg-[#a3742f]'
                  : 'bg-[#0B2538] text-[#F9F7F2] hover:bg-[#0F766E]'
              }`}
            >
              Sign In
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={
              mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            className={`md:hidden p-2.5 min-w-[44px] min-h-[44px] rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
              isHeroTransparent
                ? 'text-white hover:bg-white/10 border border-white/20'
                : 'text-[#0B2538] hover:bg-[#EFECE6] border border-[#E2DBD0]'
            }`}
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile-First Touch Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className={`md:hidden border-t px-4 py-4 space-y-3 ${
            isHeroTransparent
              ? 'bg-[#0B2538] border-white/15 text-[#F9F7F2]'
              : 'bg-[#F9F7F2] border-[#E2DBD0] text-[#18222B]'
          }`}
        >
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate('/');
              }}
              className={`w-full px-4 py-3 min-h-[46px] rounded-xl text-sm font-semibold flex items-center justify-between cursor-pointer ${
                currentPath === '/'
                  ? 'bg-[#0F766E] text-white'
                  : isHeroTransparent
                  ? 'bg-white/10 text-white'
                  : 'bg-white border border-[#E2DBD0] text-[#0B2538]'
              }`}
            >
              <span className="flex items-center gap-2">
                <Home className="w-4 h-4 text-[#B8863B]" />
                <span>Welcome Home</span>
              </span>
            </button>
            {primaryTabs.map((tab) => {
              const isActive = currentPath === tab.path;
              return (
                <button
                  key={tab.path}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate(tab.path);
                  }}
                  className={`w-full px-4 py-3.5 min-h-[48px] rounded-xl text-sm font-semibold flex items-center justify-between cursor-pointer ${
                    isActive
                      ? 'bg-[#0F766E] text-white'
                      : isHeroTransparent
                      ? 'bg-white/10 text-white'
                      : 'bg-white border border-[#E2DBD0] text-[#0B2538]'
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.badge !== undefined && (
                    <span className="text-xs font-mono-tabular px-2 py-0.5 rounded bg-black/15">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            {secondaryRoutes.map((r) => {
              const Icon = r.icon;
              return (
                <button
                  key={r.path}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate(r.path);
                  }}
                  className={`px-3 py-3 min-h-[44px] rounded-xl text-xs font-medium flex items-center gap-2 text-left cursor-pointer ${
                    isHeroTransparent
                      ? 'bg-white/10 text-white'
                      : 'bg-white border border-[#E2DBD0] text-[#0B2538]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 text-[#B8863B] shrink-0" />
                  <span className="truncate">{r.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setIsCostCalcOpen(true);
              }}
              className={`px-3 py-3 min-h-[44px] rounded-xl text-xs font-medium flex items-center gap-2 text-left cursor-pointer ${
                isHeroTransparent
                  ? 'bg-white/10 text-white'
                  : 'bg-white border border-[#E2DBD0] text-[#0B2538]'
              }`}
            >
              <Calculator className="w-3.5 h-3.5 text-[#B8863B] shrink-0" />
              <span>Budget Calculator</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setIsConciergeOpen(true);
              }}
              className="px-3 py-3 min-h-[44px] rounded-xl text-xs font-semibold flex items-center gap-2 text-left bg-[#0F766E] text-white cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#FDE047] shrink-0" />
              <span>AI Guide</span>
            </button>
          </div>

          <div
            className={`px-3.5 py-2.5 rounded-xl flex items-center justify-between text-xs ${
              isHeroTransparent
                ? 'bg-white/10 text-white'
                : 'bg-white border border-[#E2DBD0] text-[#0B2538]'
            }`}
          >
            <span className="font-medium">Display Currency</span>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              aria-label="Select display currency on mobile"
              className="bg-[#F9F7F2] border border-[#DED6C6] rounded-md px-2.5 py-1 font-mono-tabular font-semibold text-[#0B2538] cursor-pointer"
            >
              <option value="OMR">OMR</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
              <option value="AED">AED</option>
            </select>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-black/10">
            {isAuthenticated && user ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate('/profile');
                  }}
                  className={`flex-1 py-3 min-h-[44px] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                    isHeroTransparent
                      ? 'bg-white/10 text-white'
                      : 'bg-white border border-[#E2DBD0] text-[#0B2538]'
                  }`}
                >
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>{user.fullName.split(' ')[0]}’s Settings</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    void logout();
                  }}
                  className="px-4 py-3 min-h-[44px] rounded-xl bg-[#9A3412] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/login');
                }}
                className="w-full py-3 min-h-[44px] rounded-xl bg-[#B8863B] text-white text-xs font-semibold cursor-pointer"
              >
                Sign In / Create Account
              </button>
            )}
          </div>
        </nav>
      )}
    </header>
  );
};
