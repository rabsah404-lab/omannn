import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Search, X, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DESTINATIONS,
  ACTIVITIES,
  ACCOMMODATIONS,
  SAMPLE_ITINERARIES,
} from '../data/omanData';

interface SearchResultItem {
  id: string;
  group: 'Destinations' | 'Attractions' | 'Activities' | 'Itineraries' | 'Accommodation';
  title: string;
  subtitle: string;
  path: string;
}

export const GlobalSearchModal: React.FC = () => {
  const { isSearchOpen, setIsSearchOpen, navigate } = useApp();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('oman_recent_searches_v1');
      return saved ? JSON.parse(saved) : ['Wadi Shab', 'Jebel Akhdar', 'Nizwa Fort', 'Desert camp'];
    } catch {
      return ['Wadi Shab', 'Jebel Akhdar', 'Nizwa Fort'];
    }
  });
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isSearchOpen) return;
    setTimeout(() => inputRef.current?.focus(), 50);
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onEscape);
    return () => window.removeEventListener('keydown', onEscape);
  }, [isSearchOpen, setIsSearchOpen]);

  const allItems = useMemo<SearchResultItem[]>(() => {
    const list: SearchResultItem[] = [];

    DESTINATIONS.forEach((d) => {
      list.push({
        id: `dest-${d.id}`,
        group: 'Destinations',
        title: d.name,
        subtitle: `${d.governorate} · ${d.shortDescription}`,
        path: `/destinations/${d.slug}`,
      });
      d.attractions.forEach((att, idx) => {
        list.push({
          id: `att-${d.id}-${idx}`,
          group: 'Attractions',
          title: att.name,
          subtitle: `${d.name} (${att.type}) · ${att.summary}`,
          path: `/destinations/${d.slug}`,
        });
      });
    });

    ACTIVITIES.forEach((a) => {
      list.push({
        id: `act-${a.id}`,
        group: 'Activities',
        title: a.title,
        subtitle: `${a.destinationName} · ${a.category} · ${a.durationHours} hrs`,
        path: `/experiences`,
      });
    });

    SAMPLE_ITINERARIES.forEach((it) => {
      list.push({
        id: `itin-${it.id}`,
        group: 'Itineraries',
        title: it.title,
        subtitle: `${it.durationDays} Days · ${it.tripStyle} · Est. ${it.estimatedBudgetOmr} OMR`,
        path: `/itineraries`,
      });
    });

    ACCOMMODATIONS.forEach((acc) => {
      list.push({
        id: `acc-${acc.id}`,
        group: 'Accommodation',
        title: acc.name,
        subtitle: `${acc.category} · ${acc.locationLabel}`,
        path: `/accommodations`,
      });
    });

    return list;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 10);
    return allItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [query, allItems]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!isSearchOpen) return null;

  const handleSelect = (item: SearchResultItem) => {
    if (query.trim().length > 1) {
      const updated = [query.trim(), ...recentSearches.filter((r) => r !== query.trim())].slice(0, 5);
      setRecentSearches(updated);
      try {
        localStorage.setItem('oman_recent_searches_v1', JSON.stringify(updated));
      } catch {
        // ignore
      }
    }
    setIsSearchOpen(false);
    navigate(item.path);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % Math.max(1, filtered.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length));
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      handleSelect(filtered[activeIndex]);
    }
  };

  const groups: SearchResultItem['group'][] = [
    'Destinations',
    'Attractions',
    'Activities',
    'Itineraries',
    'Accommodation',
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B2538]/60 backdrop-blur-xs flex items-start justify-center pt-16 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Global Search"
      onClick={() => setIsSearchOpen(false)}
    >
      <div
        className="w-full max-w-2xl bg-[#F9F7F2] border border-[#E2DBD0] rounded-xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-3 px-4 sm:px-5 py-3.5 sm:py-4 border-b border-[#E2DBD0] bg-white">
          <Search className="w-5 h-5 text-[#0F766E] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try: 4 days in Salalah, Wadi Shab, 4x4 camp, or Nizwa..."
            aria-label="Global Oman travel search"
            className="w-full text-sm text-[#18222B] placeholder:text-[#7A8999] focus:outline-none min-h-[36px]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-xs font-semibold text-[#4E5D6C] hover:text-[#18222B] px-2.5 py-1.5 cursor-pointer"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsSearchOpen(false)}
            className="p-2 min-w-[38px] min-h-[38px] flex items-center justify-center text-[#4E5D6C] hover:text-[#18222B] rounded cursor-pointer"
            aria-label="Close search"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Recent Searches Strip */}
        {!query && recentSearches.length > 0 && (
          <div className="px-4 sm:px-5 py-2.5 bg-[#F1ECE1] border-b border-[#E2DBD0] flex items-center gap-2 flex-wrap text-xs">
            <span className="text-[#4E5D6C] font-medium">Suggestions:</span>
            {recentSearches.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(term)}
                className="text-[#0B2538] hover:text-[#0F766E] underline underline-offset-2 py-1 px-1 cursor-pointer"
              >
                {term}
              </button>
            ))}
          </div>
        )}

        {/* Grouped Results */}
        <div className="max-h-[65vh] overflow-y-auto p-3 sm:p-4 space-y-5">
          {filtered.length === 0 ? (
            <div className="py-10 px-4 text-center space-y-3">
              <p className="font-display text-xl text-[#18222B]">
                No matches found for “{query}”
              </p>
              <p className="text-xs text-[#4E5D6C]">
                Try searching for Muscat, Wadi Shab, Jebel Akhdar, Khareef, snorkeling, or desert camps.
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="px-4 py-2 min-h-[40px] rounded-lg bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] cursor-pointer"
              >
                Clear Search
              </button>
            </div>
          ) : (
            groups.map((grp) => {
              const itemsInGroup = filtered.filter((i) => i.group === grp);
              if (itemsInGroup.length === 0) return null;
              return (
                <div key={grp} className="space-y-1.5">
                  <div className="px-2 text-xs font-semibold text-[#4E5D6C] tracking-wide">
                    {grp} ({itemsInGroup.length})
                  </div>
                  <div className="space-y-1">
                    {itemsInGroup.map((item) => {
                      const flatIdx = filtered.findIndex((f) => f.id === item.id);
                      const isSelected = flatIdx === activeIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelect(item)}
                          onMouseEnter={() => setActiveIndex(flatIdx)}
                          className={`w-full text-left px-3 py-2.5 min-h-[46px] rounded-lg flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#0B2538] text-[#F9F7F2]'
                              : 'hover:bg-[#EFECE6] text-[#18222B]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-medium truncate">{item.title}</div>
                            <div
                              className={`text-xs truncate ${
                                isSelected ? 'text-[#D0D9E0]' : 'text-[#4E5D6C]'
                              }`}
                            >
                              {item.subtitle}
                            </div>
                          </div>
                          <ArrowRight
                            className={`w-4 h-4 shrink-0 ${
                              isSelected ? 'text-[#B8863B]' : 'text-[#7A8999]'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer keyboard hints */}
        <div className="px-5 py-2.5 bg-[#F1ECE1] border-t border-[#E2DBD0] flex items-center justify-between text-[11px] text-[#4E5D6C]">
          <span>Use ↑↓ arrows to navigate · Enter to open · Esc to close</span>
          <span>Real-time catalog search</span>
        </div>
      </div>
    </div>
  );
};
