import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Heart,
  Sparkles,
  User,
  CloudSun,
  Briefcase,
  Sun,
  Luggage,
  Calculator,
  ChevronDown,
  Compass,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CurrencyCode } from '../types/travel';

export const WorkspaceUtilityBar: React.FC = () => {
  const {
    currentPath,
    navigate,
    favorites,
    trips,
    user,
    isAuthenticated,
    currency,
    setCurrency,
    setIsSearchOpen,
    setIsConciergeOpen,
    setIsQuizOpen,
    setIsSimulatorOpen,
    setIsPackingOpen,
    setIsCostCalcOpen,
  } = useApp();

  const [toolsOpen, setToolsOpen] = useState(false);
  const toolsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (toolsRef.current && !toolsRef.current.contains(e.target as Node)) {
        setToolsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toolItems = [
    {
      label: 'Travel DNA Quiz',
      description: '4-step matcher for your Oman style',
      icon: Sparkles,
      iconClass: 'text-[#B8863B]',
      action: () => setIsQuizOpen(true),
    },
    {
      label: '360° Light Simulator',
      description: 'Preview golden hour & camera presets',
      icon: Sun,
      iconClass: 'text-amber-600',
      action: () => setIsSimulatorOpen(true),
    },
    {
      label: 'Expedition Packing List',
      description: 'Biome checklist for wadi, desert & peak',
      icon: Luggage,
      iconClass: 'text-[#0F766E]',
      action: () => setIsPackingOpen(true),
    },
    {
      label: 'OMR Budget Calculator',
      description: 'Estimate 4WD, camp & stay costs live',
      icon: Calculator,
      iconClass: 'text-[#0B2538]',
      action: () => setIsCostCalcOpen(true),
    },
  ];

  return (
    <div className="bg-[#F1ECE1] border-b border-[#E2DBD0] px-4 sm:px-6 lg:px-12 py-2.5 text-xs text-[#4E5D6C] no-print">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left Cluster: Essential Guides & Grouped Traveler Tools */}
        <div className="flex items-center gap-3 sm:gap-5">
          <button
            type="button"
            onClick={() => navigate('/weather-guide')}
            className={`hidden sm:flex items-center gap-1.5 whitespace-nowrap shrink-0 py-1 hover:text-[#0B2538] transition-colors cursor-pointer ${
              currentPath === '/weather-guide' ? 'font-semibold text-[#0F766E]' : ''
            }`}
          >
            <CloudSun className="w-3.5 h-3.5 text-[#0F766E]" />
            <span>Weather & Safety Guide</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/about')}
            className={`hidden md:inline-block whitespace-nowrap shrink-0 py-1 hover:text-[#0B2538] transition-colors cursor-pointer ${
              currentPath === '/about' ? 'font-semibold text-[#0F766E]' : ''
            }`}
          >
            About Oman
          </button>

          {/* Grouped Traveler Tools Dropdown */}
          <div className="relative" ref={toolsRef}>
            <button
              type="button"
              onClick={() => setToolsOpen((prev) => !prev)}
              aria-expanded={toolsOpen}
              className="flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-white border border-[#DED6C6] text-[#0B2538] font-medium hover:border-[#0B2538] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5 text-[#B8863B]" />
              <span>Travel Tools</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#4E5D6C] transition-transform ${
                  toolsOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {toolsOpen && (
              <div
                role="menu"
                aria-label="Interactive travel planning tools"
                className="absolute left-0 mt-2 w-72 bg-white border border-[#E2DBD0] rounded-xl shadow-xl p-2 z-50 space-y-1"
              >
                {toolItems.map((tool) => {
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
                      className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-[#F9F7F2] flex items-start gap-3 transition-colors cursor-pointer"
                    >
                      <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${tool.iconClass}`} />
                      <div>
                        <div className="text-xs font-semibold text-[#0B2538]">{tool.label}</div>
                        <div className="text-[11px] text-[#4E5D6C]">{tool.description}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Cluster: Search, Concierge, Saved, Trips, Currency, Account */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 ml-auto">
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-white border border-[#DED6C6] text-[#18222B] hover:border-[#0B2538] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="Open global search"
          >
            <Search className="w-3.5 h-3.5 text-[#0F766E]" />
            <span>Search</span>
            <kbd className="hidden md:inline-block text-[10px] font-mono-tabular text-[#4E5D6C] ml-1">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setIsConciergeOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-[#0F766E] text-white font-semibold hover:bg-[#0B2538] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FDE047]" />
            <span>AI Concierge</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/saved')}
            className={`flex items-center gap-1 py-1 hover:text-[#0B2538] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentPath === '/saved' ? 'font-semibold text-[#0B2538]' : ''
            }`}
            aria-label={`Saved items (${favorites.length})`}
          >
            <Heart className="w-3.5 h-3.5 text-[#B8863B]" />
            <span className="hidden sm:inline">Saved</span>
            <span className="font-mono-tabular">({favorites.length})</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className={`flex items-center gap-1 py-1 hover:text-[#0B2538] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentPath === '/dashboard' ? 'font-semibold text-[#0B2538]' : ''
            }`}
            aria-label={`My trips (${trips.length})`}
          >
            <Briefcase className="w-3.5 h-3.5 text-[#0B2538]" />
            <span className="hidden sm:inline">Trips</span>
            <span className="font-mono-tabular">({trips.length})</span>
          </button>

          <label className="flex items-center whitespace-nowrap shrink-0">
            <span className="sr-only">Select currency</span>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="bg-white border border-[#DED6C6] rounded-md px-2 py-1 font-mono-tabular font-medium text-[#18222B] focus:outline-none focus:border-[#0B2538] cursor-pointer"
              aria-label="Currency selector"
            >
              <option value="OMR">OMR</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
              <option value="AED">AED</option>
            </select>
          </label>

          {isAuthenticated && user ? (
            <button
              type="button"
              onClick={() => navigate('/profile')}
              className="flex items-center gap-1.5 py-1 font-semibold text-[#0B2538] hover:text-[#0F766E] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <User className="w-3.5 h-3.5" />
              <span className="truncate max-w-[90px]">{user.fullName.split(' ')[0]}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="flex items-center gap-1 py-1 font-semibold text-[#0B2538] hover:text-[#0F766E] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <User className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
