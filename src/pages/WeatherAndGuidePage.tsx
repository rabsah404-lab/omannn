import React, { useState, useEffect } from 'react';
import {
  Wind,
  Calendar,
  ShieldCheck,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import { DESTINATIONS } from '../data/omanData';
import { WeatherForecastResponse } from '../types/travel';

export const WeatherAndGuidePage: React.FC = () => {
  const [selectedDestId, setSelectedDestId] = useState('muscat');
  const [selectedDateCheck, setSelectedDateCheck] = useState(() => {
    const dt = new Date();
    dt.setDate(dt.getDate() + 2);
    return dt.toISOString().split('T')[0];
  });
  const [weather, setWeather] = useState<WeatherForecastResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchWeather = async (destId: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/weather?destinationId=${encodeURIComponent(destId)}`);
      const data = await res.json();
      setWeather(data);
    } catch {
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(selectedDestId);
  }, [selectedDestId]);

  const matchingDateForecast = weather?.daily?.find(
    (d) => d.date === selectedDateCheck
  );

  return (
    <div className="min-h-screen bg-[#F9F7F2] py-10 sm:py-12 px-4 sm:px-6 lg:px-12">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2DBD0] pb-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#0F766E] tracking-wide uppercase">
              Meteorology & Official Practical Guidance
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B2538]">
              Oman Weather & Practical Travel Guide
            </h1>
          </div>
          <p className="text-sm text-[#4E5D6C] max-w-md">
            Live Open-Meteo meteorological forecasts for verified destination coordinates, paired with cultural etiquette and Royal Oman Police safety advisories.
          </p>
        </div>

        {/* ===================================================================
            1. LIVE WEATHER & 7-DAY FORECAST EXPLORER
        =================================================================== */}
        <section className="bg-white border border-[#E2DBD0] rounded-xl p-5 sm:p-6 lg:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2DBD0] pb-5">
            <div className="space-y-1">
              <h2 className="font-display text-2xl font-semibold text-[#0B2538]">
                Destination Weather & Date Forecast Checker
              </h2>
              <p className="text-xs text-[#4E5D6C]">
                Select any Omani destination and travel date. Dates within 7 days show live API forecasts; future dates display verified seasonal climatology.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
              <select
                value={selectedDestId}
                onChange={(e) => setSelectedDestId(e.target.value)}
                aria-label="Select destination for weather"
                className="flex-1 sm:flex-none px-3.5 py-2.5 min-h-[44px] rounded-lg bg-[#F9F7F2] border border-[#E2DBD0] text-xs font-semibold text-[#0B2538]"
              >
                {DESTINATIONS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.governorate})
                  </option>
                ))}
              </select>

              <input
                type="date"
                value={selectedDateCheck}
                onChange={(e) => setSelectedDateCheck(e.target.value)}
                aria-label="Select date for forecast"
                className="px-3.5 py-2.5 min-h-[44px] rounded-lg bg-[#F9F7F2] border border-[#E2DBD0] text-xs font-mono-tabular"
              />

              <button
                type="button"
                onClick={() => fetchWeather(selectedDestId)}
                className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg bg-[#F1ECE1] text-[#0B2538] hover:bg-[#E2DBD0] cursor-pointer"
                title="Refresh live weather"
                aria-label="Refresh live weather"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {loading ? (
            <div role="status" aria-busy="true" className="space-y-4">
              <div className="text-xs font-semibold text-[#0F766E]">
                Fetching meteorological conditions from Open-Meteo...
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-24 bg-[#EFECE6] rounded-xl" />
                ))}
              </div>
            </div>
          ) : weather ? (
            <div className="space-y-6">
              {/* Current Conditions + Selected Date Check */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 p-6 rounded-xl bg-[#0B2538] text-[#F9F7F2] space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#E8D5B5] font-mono-tabular">
                    <span>
                      {weather.destinationName} ({weather.coordinates[0]}°N,{' '}
                      {weather.coordinates[1]}°E)
                    </span>
                    <span>
                      {weather.isLiveApi ? 'Live Open-Meteo API' : 'Seasonal Fallback'}
                    </span>
                  </div>

                  {weather.current ? (
                    <div className="flex items-baseline gap-4 pt-1">
                      <span className="font-mono-tabular text-4xl font-bold text-white">
                        {weather.current.temperature}
                        {weather.units.temperature}
                      </span>
                      <span className="text-sm text-[#D0D9E0]">
                        {weather.current.conditionLabel}
                      </span>
                    </div>
                  ) : (
                    <div className="text-sm text-[#D0D9E0]">
                      Live current observation unavailable offline.
                    </div>
                  )}

                  {weather.current && (
                    <div className="text-xs text-[#D0D9E0] flex items-center gap-2 font-mono-tabular">
                      <Wind className="w-3.5 h-3.5 text-[#B8863B]" />
                      <span>
                        Wind: {weather.current.windspeed} {weather.units.windspeed}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Timestamp: {new Date(weather.fetchedAtUtc).toUTCString()}
                      </span>
                    </div>
                  )}
                </div>

                {/* Selected Date Specific Result */}
                <div className="lg:col-span-7 p-6 rounded-xl bg-[#F9F7F2] border border-[#E2DBD0] flex flex-col justify-between space-y-3">
                  <div className="text-xs font-semibold text-[#0F766E] flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    <span>Forecast Check for {selectedDateCheck}</span>
                  </div>

                  {matchingDateForecast ? (
                    <div className="space-y-1">
                      <div className="font-display text-2xl font-semibold text-[#0B2538]">
                        {matchingDateForecast.conditionLabel} — High{' '}
                        <span className="font-mono-tabular">
                          {matchingDateForecast.tempMax}°C
                        </span>{' '}
                        / Low{' '}
                        <span className="font-mono-tabular">
                          {matchingDateForecast.tempMin}°C
                        </span>
                      </div>
                      <p className="text-xs text-[#4E5D6C] font-mono-tabular">
                        Estimated precipitation: {matchingDateForecast.precipitationSumMm} mm
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <div className="font-display text-xl font-semibold text-[#0B2538]">
                        Date Outside 7-Day Live Meteorological Window
                      </div>
                      <p className="text-xs text-[#4E5D6C] leading-relaxed">
                        {weather.seasonalGuidanceNote}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* 7-Day Forecast Strip */}
              {weather.daily.length > 0 && (
                <div className="space-y-2.5">
                  <div className="text-xs font-semibold text-[#0B2538]">
                    7-Day Meteorological Forecast ({weather.destinationName})
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                    {weather.daily.map((d) => (
                      <button
                        key={d.date}
                        type="button"
                        onClick={() => setSelectedDateCheck(d.date)}
                        className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                          selectedDateCheck === d.date
                            ? 'bg-[#0B2538] text-white border-[#0B2538]'
                            : 'bg-[#F9F7F2] text-[#18222B] border-[#E2DBD0] hover:border-[#0F766E]'
                        }`}
                      >
                        <div className="text-xs font-mono-tabular opacity-80">
                          {d.date}
                        </div>
                        <div className="text-sm font-mono-tabular font-bold mt-1">
                          {d.tempMax}° / {d.tempMin}°C
                        </div>
                        <div className="text-[11px] mt-1 truncate opacity-90">
                          {d.conditionLabel}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </section>

        {/* ===================================================================
            2. PRACTICAL OMAN TRAVEL INFORMATION & OFFICIAL GUIDANCE
        =================================================================== */}
        <section className="space-y-6">
          <div className="border-b border-[#E2DBD0] pb-4">
            <h2 className="font-display text-3xl font-semibold text-[#0B2538]">
              Practical Sultanate Travel Handbook
            </h2>
            <p className="text-xs text-[#4E5D6C] mt-1">
              Clearly distinguishing general planning advice from official Sultanate of Oman regulations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl bg-white border border-[#E2DBD0] space-y-3">
              <div className="text-xs font-semibold text-[#0F766E]">
                01. Transportation & 4WD Checkpoints
              </div>
              <h3 className="font-display text-2xl font-semibold text-[#0B2538]">
                Driving in Oman
              </h3>
              <p className="text-xs text-[#4E5D6C] leading-relaxed">
                <strong>General Advice:</strong> Oman drives on the right along modern, well-lit highways linking Muscat, Sur, Nizwa, and Sohar. A standard 2WD saloon car suffices for Muscat, Nizwa, Sur, and the Wadi Shab parking lot.
              </p>
              <p className="text-xs text-[#18222B] leading-relaxed">
                <strong>Official Regulation:</strong> The Royal Oman Police (ROP) enforces a mandatory 4WD/AWD checkpoint at Birkat Al Mouz before ascending Jebel Akhdar. Entering Wahiba Sands also requires a high-clearance 4x4 with tires deflated to 15–18 PSI.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-white border border-[#E2DBD0] space-y-3">
              <div className="text-xs font-semibold text-[#0F766E]">
                02. Cultural Etiquette & Hospitality
              </div>
              <h3 className="font-display text-2xl font-semibold text-[#0B2538]">
                Respecting Local Customs
              </h3>
              <p className="text-xs text-[#4E5D6C] leading-relaxed">
                <strong>General Advice:</strong> Both men and women should wear clothing that covers shoulders and knees in public spaces, souqs, and traditional villages. At wadis frequented by local families, wear a t-shirt and shorts over swimwear.
              </p>
              <p className="text-xs text-[#18222B] leading-relaxed">
                <strong>Mosque Dress Code:</strong> Non-Muslim visitors are welcome at Sultan Qaboos Grand Mosque (Sat–Thu 08:00–11:00); women must cover hair, wrists, and ankles, and men must wear long trousers.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-white border border-[#E2DBD0] space-y-3">
              <div className="text-xs font-semibold text-[#0F766E]">
                03. Packing Guidance by Region
              </div>
              <h3 className="font-display text-2xl font-semibold text-[#0B2538]">
                What to Pack
              </h3>
              <ul className="text-xs text-[#4E5D6C] space-y-1.5 leading-relaxed">
                <li>• <strong>Wadis:</strong> Closed-toe gripping water shoes (limestone boulders are slick) and a dry bag for electronics.</li>
                <li>• <strong>Jebel Akhdar (2,000m):</strong> Warm fleece or down layer; winter nights drop to 4°C–8°C.</li>
                <li>• <strong>Power & Currency:</strong> UK-style 3-pin Type G sockets (240V). Carry cash Omani Rials (OMR) for village souqs and the 1 OMR Wadi Shab boat shuttle.</li>
              </ul>
            </div>
          </div>

          {/* Official Safety & Emergency Resources */}
          <div className="p-6 lg:p-8 rounded-xl bg-[#0B2538] text-[#F9F7F2] grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-2">
              <div className="flex items-center gap-2 text-xs text-[#B8863B] font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>Official Emergency & Civil Defence Resources</span>
              </div>
              <h3 className="font-display text-2xl font-semibold text-white">
                Royal Oman Police & Wadi Flash-Flood Protocol
              </h3>
              <p className="text-xs text-[#D0D9E0] leading-relaxed">
                In any medical, traffic, or mountain rescue emergency across the Sultanate of Oman, dial <strong className="text-white font-mono-tabular">9999</strong> (Royal Oman Police Operations & Civil Defence). Never cross a flooded road crest (wadi crossing) by vehicle or enter a canyon wadi if rain is forecast in the catchment mountains.
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-col gap-2.5 text-xs">
              <a
                href="https://www.rop.gov.om"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-between"
              >
                <span>Royal Oman Police (eVisa & Traffic)</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#B8863B]" />
              </a>
              <a
                href="https://www.fm.gov.om"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-between"
              >
                <span>Foreign Ministry of Oman</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#B8863B]" />
              </a>
              <a
                href="https://experienceoman.om"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-between"
              >
                <span>Ministry of Heritage & Tourism</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#B8863B]" />
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
