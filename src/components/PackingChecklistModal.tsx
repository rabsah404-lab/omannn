import React, { useState, useEffect } from 'react';
import {
  X,
  Check,
  Plus,
  Trash2,
  Printer,
  FileDown,
  Image as ImageIcon,
  Luggage,
  ShieldAlert,
  RotateCcw,
  CheckCircle2,
  Waves,
  Flame,
  Mountain,
  Landmark,
  Compass,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  downloadPackingChecklistImage,
  downloadPackingChecklistPdf,
  triggerBrowserPrint,
} from '../utils/tripExport';

interface PackingItem {
  id: string;
  name: string;
  category: 'wadi' | 'desert' | 'mountain' | 'culture' | 'tech';
  essential: boolean;
  notes: string;
  isPacked: boolean;
}

const DEFAULT_PACKING_ITEMS: PackingItem[] = [
  // Wadi & Canyon
  {
    id: 'w1',
    name: 'Grippy Neoprene Water Shoes',
    category: 'wadi',
    essential: true,
    notes: 'Submerged limestone rocks in Wadi Shab and Wadi Bani Khalid are slick.',
    isPacked: false,
  },
  {
    id: 'w2',
    name: '20L Submersible Waterproof Dry Bag',
    category: 'wadi',
    essential: true,
    notes: 'Keeps phone, car keys, and dry clothes safe while swimming through caves.',
    isPacked: false,
  },
  {
    id: 'w3',
    name: 'Rashguard / Modest Quick-Dry Swimshirt',
    category: 'wadi',
    essential: true,
    notes: 'Culturally respectful swimwear for public wadis; protects against UV.',
    isPacked: false,
  },
  {
    id: 'w4',
    name: 'Waterproof Floating Phone Pouch',
    category: 'wadi',
    essential: false,
    notes: 'Enables photos inside the submerged keyhole cave waterfall.',
    isPacked: false,
  },

  // Desert Sands
  {
    id: 'd1',
    name: 'Brass Tire Deflator & Pressure Gauge',
    category: 'desert',
    essential: true,
    notes: 'Crucial for lowering 4WD tires to 16 PSI before Wahiba Sands dunes.',
    isPacked: false,
  },
  {
    id: 'd2',
    name: 'Polarized UV400 Sunglasses',
    category: 'desert',
    essential: true,
    notes: 'Protects eyes against intense desert sand glare and reflective mirages.',
    isPacked: false,
  },
  {
    id: 'd3',
    name: 'Wide-Brim Sun Hat & Cotton Shemagh',
    category: 'desert',
    essential: true,
    notes: 'Protects head and neck during afternoon dune walks.',
    isPacked: false,
  },
  {
    id: 'd4',
    name: '12V Portable Tire Air Compressor',
    category: 'desert',
    essential: false,
    notes: 'Re-inflates tires to 35 PSI once returning from sand to asphalt.',
    isPacked: false,
  },

  // Mountain Peaks
  {
    id: 'm1',
    name: 'Warm Fleece / Down Jacket for High Altitudes',
    category: 'mountain',
    essential: true,
    notes: 'Jebel Shams (3,009m) drops to 5°C–10°C at night even in warmer months.',
    isPacked: false,
  },
  {
    id: 'm2',
    name: 'Sturdy Ankle-Support Hiking Boots',
    category: 'mountain',
    essential: true,
    notes: 'Rocky Balcony Walk trail features loose scree and sheer cliff drop-offs.',
    isPacked: false,
  },
  {
    id: 'm3',
    name: 'Trekking Poles with Rubber Tips',
    category: 'mountain',
    essential: false,
    notes: 'Takes pressure off knees when descending 600m into deep mountain canyons.',
    isPacked: false,
  },

  // Heritage & Culture
  {
    id: 'c1',
    name: 'Breathable Linen Long Trousers / Maxi Skirts',
    category: 'culture',
    essential: true,
    notes: 'Required for Sultan Qaboos Grand Mosque, forts, and local souqs.',
    isPacked: false,
  },
  {
    id: 'c2',
    name: 'Lightweight Headscarf / Shayla (for Women)',
    category: 'culture',
    essential: true,
    notes: 'Required to cover hair when entering mosques; shields against sun.',
    isPacked: false,
  },
  {
    id: 'c3',
    name: 'Easy Slip-On Shoes / Loafers',
    category: 'culture',
    essential: false,
    notes: 'Makes taking shoes off at mosque entrances and majlis carpets fast.',
    isPacked: false,
  },

  // Tech & Navigation
  {
    id: 't1',
    name: 'Offline Satellite GPS Maps (Maps.me / Google Offline)',
    category: 'tech',
    essential: true,
    notes: 'Cell cellular data drops in deep gorges and interior Sharqiyah dunes.',
    isPacked: false,
  },
  {
    id: 't2',
    name: 'UK Type G 3-Pin Power Plug Adapter',
    category: 'tech',
    essential: true,
    notes: 'Oman uses the standard 3-pin British plug standard (240V).',
    isPacked: false,
  },
  {
    id: 't3',
    name: '20,000mAh High-Capacity Power Bank',
    category: 'tech',
    essential: true,
    notes: 'Critical for all-day navigation while wild camping in wadis.',
    isPacked: false,
  },
  {
    id: 't4',
    name: 'Electrolyte Powder Packets & Rehydration Salts',
    category: 'tech',
    essential: true,
    notes: 'Sustains hydration in arid heat when hiking in dry riverbeds.',
    isPacked: false,
  },
];

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const PackingChecklistModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { showToast } = useApp();
  const [items, setItems] = useState<PackingItem[]>(() => {
    try {
      const saved = localStorage.getItem('oman_expedition_packing');
      return saved ? JSON.parse(saved) : DEFAULT_PACKING_ITEMS;
    } catch {
      return DEFAULT_PACKING_ITEMS;
    }
  });

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] = useState<PackingItem['category']>('wadi');
  const [confirmingReset, setConfirmingReset] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('oman_expedition_packing', JSON.stringify(items));
    } catch {
      // Ignore localStorage write error
    }
  }, [items]);

  if (!isOpen) return null;

  const toggleItem = (id: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isPacked: !item.isPacked } : item))
    );
  };

  const deleteItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    const newItem: PackingItem = {
      id: `custom-${Date.now()}`,
      name: newItemName.trim(),
      category: newItemCategory,
      essential: false,
      notes: 'Custom expedition item',
      isPacked: false,
    };

    setItems((prev) => [newItem, ...prev]);
    setNewItemName('');
  };

  const handleConfirmReset = () => {
    setItems(DEFAULT_PACKING_ITEMS);
    setConfirmingReset(false);
  };

  const handlePrint = () => {
    triggerBrowserPrint(() => {
      showToast(
        'Print dialog was blocked by the browser preview — use Save PDF or Download Image instead.',
        'info'
      );
    });
  };

  const handleSavePdf = () => {
    try {
      const filename = downloadPackingChecklistPdf(items);
      showToast(`Saved checklist PDF (${filename})`, 'success');
    } catch {
      showToast('Could not generate checklist PDF.', 'warning');
    }
  };

  const handleSaveImage = async () => {
    try {
      const filename = await downloadPackingChecklistImage(items);
      showToast(`Saved checklist image (${filename})`, 'success');
    } catch {
      showToast('Could not generate checklist image.', 'warning');
    }
  };

  const packedCount = items.filter((i) => i.isPacked).length;
  const totalCount = items.length;
  const percentComplete = totalCount > 0 ? Math.round((packedCount / totalCount) * 100) : 0;

  const filteredItems = items.filter((item) => {
    if (activeCategory === 'all') return true;
    return item.category === activeCategory;
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-5 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="packing-modal-title"
    >
      <div className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl sm:rounded-3xl bg-white shadow-2xl border border-[#E3DAC9] flex flex-col">
        {/* Header */}
        <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md px-4 sm:px-6 py-4 border-b border-[#E3DAC9] flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="p-2 rounded-xl bg-[#C5A059]/15 text-[#8C6D23] shrink-0">
                <Luggage className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <h2 id="packing-modal-title" className="text-base sm:text-lg font-serif font-bold text-[#0B2538] truncate">
                  Omani Expedition Packing Checklist
                </h2>
                <p className="text-xs text-[#5C6F84] truncate">
                  Wadi, desert, mountain & cultural readiness
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="sm:hidden p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl hover:bg-slate-100 text-[#5C6F84] hover:text-[#0B2538] cursor-pointer shrink-0"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleSavePdf}
              className="px-3 py-2 min-h-[40px] flex items-center gap-1.5 rounded-xl bg-[#0F766E] text-white text-xs font-semibold hover:bg-[#0B2538] transition-colors cursor-pointer"
              title="Save checklist as PDF"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>PDF</span>
            </button>
            <button
              type="button"
              onClick={handleSaveImage}
              className="px-3 py-2 min-h-[40px] flex items-center gap-1.5 rounded-xl bg-[#B8863B] text-white text-xs font-semibold hover:bg-[#a1732f] transition-colors cursor-pointer"
              title="Download checklist as PNG image"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Image</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl hover:bg-slate-100 text-[#5C6F84] hover:text-[#0B2538] transition-colors cursor-pointer"
              title="Print checklist"
              aria-label="Print checklist"
            >
              <Printer className="w-4 h-4" />
            </button>
            {confirmingReset ? (
              <div className="flex items-center gap-1.5 bg-[#FEF3C7] border border-[#F59E0B]/40 rounded-lg px-2 py-1">
                <button
                  type="button"
                  onClick={handleConfirmReset}
                  className="text-[11px] font-semibold text-[#9A3412] hover:underline cursor-pointer"
                >
                  Confirm Reset
                </button>
                <span className="text-[#9A3412]/50">·</span>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="text-[11px] font-medium text-[#4E5D6C] hover:text-[#0B2538] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl hover:bg-slate-100 text-[#5C6F84] hover:text-[#0B2538] transition-colors cursor-pointer"
                title="Reset checklist"
                aria-label="Reset checklist"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="hidden sm:flex p-2 min-w-[40px] min-h-[40px] items-center justify-center rounded-xl hover:bg-slate-100 text-[#5C6F84] hover:text-[#0B2538] transition-colors ml-1 cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-4 sm:p-6 md:p-8 space-y-6 flex-1">
          {/* Progress Banner with Radial Gauge */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-[#0B2538] to-[#122A3C] text-white flex flex-col sm:flex-row items-center justify-between gap-5 shadow-lg">
            <div className="flex items-center gap-4">
              {/* Animated SVG Circle Ring */}
              <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-white/20"
                    strokeWidth="3.5"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-[#E5C378] transition-all duration-500 ease-out"
                    strokeDasharray={`${percentComplete}, 100`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <span className="absolute text-xs font-bold text-white">{percentComplete}%</span>
              </div>

              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#E5C378]" />
                  {packedCount} of {totalCount} Essentials Packed
                </h3>
                <p className="text-xs text-white/70 mt-0.5">
                  {percentComplete === 100
                    ? '🎉 Your expedition duffel is fully prepared for the Sultanate!'
                    : percentComplete > 50
                    ? 'Great progress! Review remaining items before hitting the desert.'
                    : 'Check items as you pack them into your voyage bags.'}
                </p>
              </div>
            </div>

            <div className="text-center sm:text-right">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#E5C378]">
                Sultanate Biome Tested
              </span>
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none no-print">
            {[
              { id: 'all', label: 'All Items', icon: <Luggage className="w-3.5 h-3.5" /> },
              { id: 'wadi', label: 'Wadi & Canyon', icon: <Waves className="w-3.5 h-3.5" /> },
              { id: 'desert', label: 'Desert Sands', icon: <Flame className="w-3.5 h-3.5" /> },
              { id: 'mountain', label: 'Mountain Peaks', icon: <Mountain className="w-3.5 h-3.5" /> },
              { id: 'culture', label: 'Heritage & Mosques', icon: <Landmark className="w-3.5 h-3.5" /> },
              { id: 'tech', label: 'Tech & Navigation', icon: <Compass className="w-3.5 h-3.5" /> },
            ].map((cat) => {
              const isSelected = activeCategory === cat.id;
              const count =
                cat.id === 'all'
                  ? items.length
                  : items.filter((i) => i.category === cat.id).length;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3 py-2 min-h-[40px] rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? 'bg-[#0B2538] text-white shadow-sm'
                      : 'bg-[#F2ECE1] text-[#0B2538] hover:bg-[#EAE6DF]'
                  }`}
                >
                  {cat.icon}
                  <span>{cat.label}</span>
                  <span
                    className={`font-mono-tabular text-[11px] ${
                      isSelected ? 'text-[#E5C378]' : 'text-[#5C6F84]'
                    }`}
                  >
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Add Custom Item Form */}
          <form onSubmit={handleAddItem} className="flex flex-col sm:flex-row gap-2 no-print">
            <input
              type="text"
              placeholder="Try: CamelBak 3L Reservoir or water shoes..."
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              className="flex-1 px-3.5 py-2.5 min-h-[42px] text-xs rounded-xl border border-[#C7BFA8] placeholder:text-[#7A8999] focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
            />
            <select
              value={newItemCategory}
              onChange={(e) => setNewItemCategory(e.target.value as PackingItem['category'])}
              className="px-3 py-2.5 min-h-[42px] text-xs rounded-xl border border-[#C7BFA8] bg-white text-[#0B2538] focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
              aria-label="Select category for new item"
            >
              <option value="wadi">Wadi & Canyon</option>
              <option value="desert">Desert Sands</option>
              <option value="mountain">Mountain Peaks</option>
              <option value="culture">Heritage & Mosques</option>
              <option value="tech">Tech & Navigation</option>
            </select>
            <button
              type="submit"
              className="px-4 py-2.5 min-h-[42px] rounded-xl bg-[#C5A059] hover:bg-[#B38F46] text-[#0B2538] text-xs font-semibold flex items-center justify-center gap-1 shadow-sm transition-transform active:scale-95 cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </form>

          {/* Checklist Items List */}
          <div className="space-y-2">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                onClick={() => toggleItem(item.id)}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 group ${
                  item.isPacked
                    ? 'bg-[#F9F7F2]/60 border-[#EAE6DF] opacity-75'
                    : 'bg-white border-[#E3DAC9] hover:border-[#C5A059] hover:shadow-sm'
                }`}
              >
                {/* Checkbox button */}
                <div
                  className={`w-5 h-5 mt-0.5 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                    item.isPacked
                      ? 'bg-[#C5A059] border-[#C5A059] text-[#0B2538]'
                      : 'border-[#C7BFA8] group-hover:border-[#C5A059]'
                  }`}
                >
                  {item.isPacked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-semibold transition-colors ${
                        item.isPacked ? 'line-through text-[#5C6F84]' : 'text-[#0B2538]'
                      }`}
                    >
                      {item.name}
                    </span>
                    {item.essential && (
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.2 rounded">
                        Required
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#5C6F84] mt-0.5 leading-snug">{item.notes}</p>
                </div>

                {/* Delete button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteItem(item.id);
                  }}
                  className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 text-[#A0AEC0] hover:text-rose-500 p-1.5 transition-opacity no-print cursor-pointer"
                  aria-label={`Remove ${item.name}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Legal / Customs Advisory */}
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-3 text-xs leading-relaxed">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold">Oman Customs & Drone Flight Advisory:</h4>
              <p className="mt-0.5">
                Drones require prior commercial/filming permits from the Civil Aviation Authority and Royal Oman Police. Do not pack undeclared drones in carry-on bags. Satellite radios (e.g., Garmin InReach) should be declared at customs on arrival.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
