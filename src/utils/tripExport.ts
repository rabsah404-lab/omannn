import { jsPDF } from 'jspdf';
import { ACCOMMODATIONS, DESTINATIONS } from '../data/omanData';
import { CurrencyCode, TripBudgetBreakdown, TripItineraryDay } from '../types/travel';
import { convertFromOmr, estimateRoadTransition } from './tripCalculations';

export interface TripExportInput {
  name: string;
  status?: string;
  startDate: string;
  endDate: string;
  adults: number;
  children: number;
  startingLocation: string;
  pace: string;
  transportPreference: string;
  accommodationPreference?: string;
  selectedDestinationIds: string[];
  days: TripItineraryDay[];
  budget: TripBudgetBreakdown;
  targetBudgetOmr: number;
  generalNotes?: string;
  savedPlaceNames?: string[];
}

export interface TripExportCurrencyContext {
  currency: CurrencyCode;
  customExchangeRate?: number;
  symbol: string;
  totalOmr: number;
  totalConverted: number;
  costPerTravelerOmr: number;
  costPerTravelerConverted: number;
  dailyCostOmr: number;
  dailyCostConverted: number;
  rateSourceLabel: string;
  rateDisclosure: string;
}

export interface PackingExportItem {
  name: string;
  category: string;
  essential: boolean;
  notes: string;
  isPacked: boolean;
}

function makeSafeFilename(title: string, suffix: string, ext: string): string {
  const base = (title || 'oman-trip')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);
  return `${base || 'oman-trip'}-${suffix}.${ext}`;
}

/**
 * jsPDF built-in fonts use WinAnsi encoding. Normalize non-Latin punctuation
 * so arrows, tildes, and dashes render cleanly without garbled glyphs.
 */
function pdfSafeText(text: string): string {
  return String(text || '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2248/g, '~')
    .replace(/\u2192/g, '->')
    .replace(/\u2190/g, '<-')
    .replace(/\u00B7/g, '|')
    .replace(/\u2022/g, '*')
    .replace(/\u2026/g, '...')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, ' ');
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/**
 * Triggers native browser print, and detects if the host iframe sandbox
 * suppressed `window.print()` synchronously so callers can show helpful guidance.
 */
export function triggerBrowserPrint(onBlockedOrUnsupported?: () => void): void {
  const startedAt = Date.now();
  try {
    window.print();
    const elapsed = Date.now() - startedAt;
    // When sandboxed without `allow-modals`, Chromium silently ignores `window.print()` in < 15ms.
    if (elapsed < 25) {
      onBlockedOrUnsupported?.();
    }
  } catch {
    onBlockedOrUnsupported?.();
  }
}

/**
 * Generates and downloads a formatted multi-page A4 PDF dossier of the trip.
 * Works reliably on desktop, mobile Safari/Chrome, and inside sandboxed iframes.
 */
export function downloadTripPdf(
  trip: TripExportInput,
  budgetMeta: TripExportCurrencyContext
): string {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentW = pageW - margin * 2;
  let y = 16;

  const ensureSpace = (neededHeight: number) => {
    if (y + neededHeight > pageH - 18) {
      doc.addPage();
      y = 16;
    }
  };

  // Header Banner
  doc.setFillColor(11, 37, 56); // #0B2538
  doc.rect(0, 0, pageW, 38, 'F');
  doc.setFillColor(184, 134, 59); // #B8863B gold accent line
  doc.rect(0, 38, pageW, 1.5, 'F');

  doc.setTextColor(232, 213, 181);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('OMAN - BEYOND THE ORDINARY  |  OFFICIAL TRIP DOSSIER', margin, 11);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  const titleLines = doc.splitTextToSize(
    pdfSafeText(trip.name || 'Untitled Oman Journey'),
    contentW
  );
  doc.text(titleLines.slice(0, 2), margin, 20);

  doc.setTextColor(208, 217, 224);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const metaLine = pdfSafeText(
    `${trip.startDate} to ${trip.endDate} (${trip.days.length} Days)  |  ${trip.adults} Adults, ${trip.children} Children  |  ${trip.pace} Pace  |  ${trip.transportPreference}`
  );
  doc.text(doc.splitTextToSize(metaLine, contentW).slice(0, 1), margin, 32.5);

  y = 47;

  // Compute road transitions
  const transitions = trip.days.map((d, idx) =>
    idx === 0
      ? estimateRoadTransition(trip.startingLocation, d.destinationId)
      : estimateRoadTransition(trip.days[idx - 1].destinationId, d.destinationId)
  );
  const totalKm = transitions.reduce((acc, t) => acc + t.distanceKm, 0);
  const totalHours = Number(
    transitions.reduce((acc, t) => acc + t.estimatedHours, 0).toFixed(1)
  );

  // Key Metrics Strip (4 boxes)
  const boxGap = 3;
  const boxW = (contentW - boxGap * 3) / 4;
  const budgetLabel =
    budgetMeta.currency === 'OMR'
      ? `${budgetMeta.totalOmr.toFixed(0)} OMR`
      : `${budgetMeta.totalOmr.toFixed(0)} OMR (~${budgetMeta.totalConverted.toFixed(0)} ${budgetMeta.currency})`;

  const kpis = [
    { label: 'DESTINATIONS', value: `${trip.selectedDestinationIds.length} Stops` },
    { label: 'ROAD DISTANCE', value: `~${totalKm} km` },
    { label: 'DRIVING TIME', value: `~${totalHours} hrs` },
    { label: 'EST. TOTAL', value: budgetLabel },
  ];

  kpis.forEach((kpi, idx) => {
    const x = margin + idx * (boxW + boxGap);
    doc.setFillColor(249, 247, 242);
    doc.setDrawColor(226, 219, 208);
    doc.roundedRect(x, y, boxW, 18, 2, 2, 'FD');

    doc.setTextColor(78, 93, 108);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.text(kpi.label, x + 3, y + 6);

    doc.setTextColor(11, 37, 56);
    doc.setFontSize(9.5);
    const valLines = doc.splitTextToSize(pdfSafeText(kpi.value), boxW - 6);
    doc.text(valLines[0] || '', x + 3, y + 13);
  });

  y += 25;

  // Budget Breakdown & Rate Source Disclosure
  ensureSpace(46);
  doc.setTextColor(11, 37, 56);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`Budget Breakdown (${budgetMeta.currency})`, margin, y);
  y += 5;

  const formatBudgetVal = (omrVal: number) => {
    const clean = Number(omrVal || 0);
    if (budgetMeta.currency === 'OMR') return `${clean.toFixed(2)} OMR`;
    const conv = convertFromOmr(clean, budgetMeta.currency, budgetMeta.customExchangeRate);
    return `${clean.toFixed(2)} OMR (~${conv.toFixed(2)} ${budgetMeta.currency})`;
  };

  const budgetRows: Array<[string, number]> = [
    ['Accommodation & Camps', trip.budget.accommodation],
    ['Transportation & Fuel', trip.budget.transportation],
    ['Food & Omani Dining', trip.budget.food],
    ['Guided Tours & Activities', trip.budget.activities],
    ['Tickets & Permits', trip.budget.tickets],
    ['Shopping & Souqs', trip.budget.shopping],
    ['Miscellaneous & Contingency', trip.budget.miscellaneous],
  ];

  doc.setFillColor(249, 247, 242);
  doc.setDrawColor(226, 219, 208);
  const tableHeight = budgetRows.length * 6.5 + 14;
  doc.roundedRect(margin, y, contentW, tableHeight, 2, 2, 'FD');

  let rowY = y + 6;
  doc.setFontSize(8.5);
  budgetRows.forEach(([label, val]) => {
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(24, 34, 43);
    doc.text(pdfSafeText(label), margin + 4, rowY);

    doc.setFont('helvetica', 'bold');
    doc.text(pdfSafeText(formatBudgetVal(val)), pageW - margin - 4, rowY, {
      align: 'right',
    });
    rowY += 6.5;
  });

  doc.setDrawColor(11, 37, 56);
  doc.line(margin + 4, rowY - 2, pageW - margin - 4, rowY - 2);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 118, 110);
  doc.text('Per Traveler Average', margin + 4, rowY + 3.5);
  const perTravelerStr =
    budgetMeta.currency === 'OMR'
      ? `${budgetMeta.costPerTravelerOmr.toFixed(2)} OMR`
      : `${budgetMeta.costPerTravelerOmr.toFixed(2)} OMR (~${budgetMeta.costPerTravelerConverted.toFixed(2)} ${budgetMeta.currency})`;
  doc.text(pdfSafeText(perTravelerStr), pageW - margin - 4, rowY + 3.5, {
    align: 'right',
  });

  y += tableHeight + 4;

  // Rate Source Disclosure box
  const disclosureLines = doc.splitTextToSize(
    pdfSafeText(`${budgetMeta.rateSourceLabel}: ${budgetMeta.rateDisclosure}`),
    contentW - 8
  );
  const discBoxH = Math.max(11, disclosureLines.length * 4.2 + 5);
  ensureSpace(discBoxH + 6);
  doc.setFillColor(241, 236, 225);
  doc.setDrawColor(226, 219, 208);
  doc.roundedRect(margin, y, contentW, discBoxH, 1.5, 1.5, 'FD');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(78, 93, 108);
  doc.text(disclosureLines, margin + 4, y + 5);
  y += discBoxH + 8;

  // Day-by-Day Itinerary Section
  ensureSpace(16);
  doc.setTextColor(11, 37, 56);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Day-by-Day Expedition Schedule', margin, y);
  y += 6;

  trip.days.forEach((d, idx) => {
    const dest = DESTINATIONS.find((x) => x.id === d.destinationId);
    const stay = ACCOMMODATIONS.find((x) => x.id === d.accommodationId);
    const trans = transitions[idx];

    const headingText = pdfSafeText(
      `Day ${d.dayNumber} (${d.date}) - ${dest?.name || d.destinationId}`
    );
    const routeText = pdfSafeText(trans?.routeNote || 'Local exploration');
    const stayText = stay
      ? pdfSafeText(`Overnight Stay: ${stay.name} (${stay.locationLabel})`)
      : '';
    const notesLines = d.notes ? doc.splitTextToSize(pdfSafeText(d.notes), contentW - 8) : [];
    const itemLinesList = d.items.map((it) =>
      doc.splitTextToSize(
        pdfSafeText(
          `* ${it.timeSlot} (${it.durationHours}h): ${it.title}${it.notes ? ` - ${it.notes}` : ''}`
        ),
        contentW - 10
      )
    );

    const estimatedCardHeight =
      14 +
      (stayText ? 5 : 0) +
      (trans?.warningMessage ? 6 : 0) +
      notesLines.length * 4.2 +
      itemLinesList.reduce((acc, lines) => acc + lines.length * 4.2 + 1.5, 0) +
      6;

    ensureSpace(Math.min(estimatedCardHeight, 75));

    doc.setFillColor(249, 247, 242);
    doc.setDrawColor(226, 219, 208);

    // Draw day header bar
    doc.setFillColor(11, 37, 56);
    doc.roundedRect(margin, y, contentW, 8.5, 1.5, 1.5, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text(headingText, margin + 3.5, y + 5.7);

    doc.setTextColor(232, 213, 181);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(routeText, pageW - margin - 3.5, y + 5.7, { align: 'right' });

    y += 11.5;

    if (trans?.warningMessage) {
      ensureSpace(6);
      doc.setTextColor(154, 52, 18);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      const warnLines = doc.splitTextToSize(pdfSafeText(`! ${trans.warningMessage}`), contentW - 4);
      doc.text(warnLines, margin + 2, y);
      y += warnLines.length * 4.2 + 1.5;
    }

    if (stayText) {
      ensureSpace(6);
      doc.setTextColor(15, 118, 110);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      doc.text(stayText, margin + 2, y);
      y += 5;
    }

    if (notesLines.length > 0) {
      ensureSpace(notesLines.length * 4.2 + 3);
      doc.setTextColor(78, 93, 108);
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8);
      doc.text(notesLines, margin + 2, y);
      y += notesLines.length * 4.2 + 2;
    }

    if (itemLinesList.length === 0) {
      ensureSpace(6);
      doc.setTextColor(100, 116, 139);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text('No scheduled stops added for this day.', margin + 3, y);
      y += 5;
    } else {
      itemLinesList.forEach((lines) => {
        ensureSpace(lines.length * 4.2 + 2);
        doc.setTextColor(24, 34, 43);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.3);
        doc.text(lines, margin + 3, y);
        y += lines.length * 4.2 + 1.5;
      });
    }

    y += 4;
  });

  // General Notes & Saved Places
  if (trip.generalNotes?.trim()) {
    const notesWrapped = doc.splitTextToSize(pdfSafeText(trip.generalNotes.trim()), contentW - 8);
    ensureSpace(notesWrapped.length * 4.5 + 14);
    doc.setFillColor(241, 236, 225);
    doc.setDrawColor(226, 219, 208);
    const boxH = notesWrapped.length * 4.5 + 10;
    doc.roundedRect(margin, y, contentW, boxH, 2, 2, 'FD');
    doc.setTextColor(11, 37, 56);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('General Expedition Notes', margin + 4, y + 5.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(24, 34, 43);
    doc.text(notesWrapped, margin + 4, y + 10.5);
    y += boxH + 6;
  }

  if (trip.savedPlaceNames && trip.savedPlaceNames.length > 0) {
    const savedStr = doc.splitTextToSize(
      pdfSafeText(`Saved Places Bookmarked: ${trip.savedPlaceNames.join(' | ')}`),
      contentW
    );
    ensureSpace(savedStr.length * 4.5 + 6);
    doc.setTextColor(78, 93, 108);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text(savedStr, margin, y);
  }

  // Page Footer Numbers
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(122, 137, 153);
    doc.text(
      `OMAN - Beyond the Ordinary  |  Page ${p} of ${totalPages}`,
      pageW / 2,
      pageH - 8,
      { align: 'center' }
    );
  }

  const filename = makeSafeFilename(trip.name, 'oman-itinerary', 'pdf');
  doc.save(filename);
  return filename;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = String(text || '').split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [''];
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Renders the full trip dossier & day-by-day schedule onto a crisp high-DPI PNG image
 * and triggers an immediate file download (zero DOM/oklch Tailwind v4 issues).
 */
export async function downloadTripImage(
  trip: TripExportInput,
  budgetMeta: TripExportCurrencyContext
): Promise<string> {
  const width = 1240;
  const scale = 2; // 2x Retina sharpness (2480px PNG)
  const pad = 56;
  const contentW = width - pad * 2;

  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d');
  if (!mCtx) {
    throw new Error('Canvas 2D context is unavailable in this browser.');
  }

  const transitions = trip.days.map((d, idx) =>
    idx === 0
      ? estimateRoadTransition(trip.startingLocation, d.destinationId)
      : estimateRoadTransition(trip.days[idx - 1].destinationId, d.destinationId)
  );
  const totalKm = transitions.reduce((acc, t) => acc + t.distanceKm, 0);
  const totalHours = Number(
    transitions.reduce((acc, t) => acc + t.estimatedHours, 0).toFixed(1)
  );

  // Measure title + disclosure + all days dynamically so nothing ever clips
  mCtx.font = 'bold 42px Georgia, serif';
  const titleLines = wrapCanvasText(mCtx, trip.name || 'Untitled Oman Journey', contentW);

  mCtx.font = '15px system-ui, -apple-system, sans-serif';
  const disclosureText = `${budgetMeta.rateSourceLabel}: ${budgetMeta.rateDisclosure}`;
  const disclosureLines = wrapCanvasText(mCtx, disclosureText, contentW - 40);

  interface MeasuredDayBlock {
    day: TripItineraryDay;
    heading: string;
    route: string;
    stayLine: string;
    notesLines: string[];
    itemsLines: string[][];
    warningLines: string[];
    height: number;
  }

  const dayBlocks: MeasuredDayBlock[] = trip.days.map((d, idx) => {
    const dest = DESTINATIONS.find((x) => x.id === d.destinationId);
    const stay = ACCOMMODATIONS.find((x) => x.id === d.accommodationId);
    const trans = transitions[idx];

    const heading = `Day ${d.dayNumber} · ${d.date} — ${dest?.name || d.destinationId}`;
    const route = trans?.routeNote || 'Local exploration';
    const stayLine = stay ? `Overnight Stay: ${stay.name} (${stay.locationLabel})` : '';

    mCtx.font = '15px system-ui, -apple-system, sans-serif';
    const warningLines = trans?.warningMessage
      ? wrapCanvasText(mCtx, `Notice: ${trans.warningMessage}`, contentW - 48)
      : [];
    const notesLines = d.notes ? wrapCanvasText(mCtx, d.notes, contentW - 48) : [];

    mCtx.font = '16px system-ui, -apple-system, sans-serif';
    const itemsLines = d.items.map((it) =>
      wrapCanvasText(
        mCtx,
        `• ${it.timeSlot} (${it.durationHours}h): ${it.title}${it.notes ? ` — ${it.notes}` : ''}`,
        contentW - 56
      )
    );

    const h =
      64 + // header bar + padding
      (warningLines.length > 0 ? warningLines.length * 22 + 10 : 0) +
      (stayLine ? 28 : 0) +
      (notesLines.length > 0 ? notesLines.length * 22 + 10 : 0) +
      (itemsLines.length === 0
        ? 28
        : itemsLines.reduce((sum, lines) => sum + lines.length * 24 + 8, 0)) +
      24;

    return {
      day: d,
      heading,
      route,
      stayLine,
      notesLines,
      itemsLines,
      warningLines,
      height: h,
    };
  });

  mCtx.font = '16px system-ui, -apple-system, sans-serif';
  const generalNotesLines = trip.generalNotes?.trim()
    ? wrapCanvasText(mCtx, trip.generalNotes.trim(), contentW - 48)
    : [];

  const headerH = 165 + titleLines.length * 52;
  const kpiH = 104;
  const budgetCardH = 265 + disclosureLines.length * 22;
  const daysTotalH =
    60 + dayBlocks.reduce((acc, b) => acc + b.height + 20, 0);
  const notesBoxH =
    generalNotesLines.length > 0 ? generalNotesLines.length * 24 + 68 : 0;
  const footerH = 74;

  const totalHeight =
    headerH + 34 + kpiH + 28 + budgetCardH + 34 + daysTotalH + notesBoxH + footerH;

  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = totalHeight * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize image canvas.');
  }
  ctx.scale(scale, scale);

  // Background
  ctx.fillStyle = '#F9F7F2';
  ctx.fillRect(0, 0, width, totalHeight);

  // Header Navy Block
  ctx.fillStyle = '#0B2538';
  ctx.fillRect(0, 0, width, headerH);
  ctx.fillStyle = '#B8863B';
  ctx.fillRect(0, headerH, width, 6);

  ctx.fillStyle = '#E8D5B5';
  ctx.font = 'bold 14px system-ui, -apple-system, sans-serif';
  ctx.fillText('OMAN — BEYOND THE ORDINARY  ·  TRAVEL DOSSIER', pad, 54);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 42px Georgia, serif';
  let curY = 108;
  titleLines.forEach((line) => {
    ctx.fillText(line, pad, curY);
    curY += 52;
  });

  ctx.fillStyle = '#D0D9E0';
  ctx.font = '17px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    `${trip.startDate} to ${trip.endDate} (${trip.days.length} Days)  ·  ${trip.adults} Adults, ${trip.children} Children  ·  ${trip.pace} Pace  ·  ${trip.transportPreference}`,
    pad,
    headerH - 28
  );

  // KPI Strip
  curY = headerH + 34;
  const kpiGap = 16;
  const kpiW = (contentW - kpiGap * 3) / 4;
  const totalBudgetDisplay =
    budgetMeta.currency === 'OMR'
      ? `${budgetMeta.totalOmr.toFixed(0)} OMR`
      : `${budgetMeta.totalOmr.toFixed(0)} OMR (≈ ${budgetMeta.symbol}${budgetMeta.totalConverted.toFixed(0)})`;

  const kpis = [
    { label: 'DESTINATIONS', val: `${trip.selectedDestinationIds.length} Stops` },
    { label: 'EST. ROAD DISTANCE', val: `~${totalKm} km` },
    { label: 'EST. DRIVING TIME', val: `~${totalHours} hrs` },
    { label: 'TOTAL ESTIMATE', val: totalBudgetDisplay },
  ];

  kpis.forEach((k, i) => {
    const x = pad + i * (kpiW + kpiGap);
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#E2DBD0';
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, x, curY, kpiW, kpiH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#4E5D6C';
    ctx.font = 'bold 13px system-ui, -apple-system, sans-serif';
    ctx.fillText(k.label, x + 18, curY + 34);

    ctx.fillStyle = i === 3 ? '#0F766E' : '#0B2538';
    ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
    ctx.fillText(k.val, x + 18, curY + 72);
  });

  // Budget Breakdown Card
  curY += kpiH + 28;
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#E2DBD0';
  drawRoundedRect(ctx, pad, curY, contentW, budgetCardH, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0B2538';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(`Budget Breakdown (${budgetMeta.currency})`, pad + 24, curY + 40);

  const fmtAmt = (omr: number) => {
    const clean = Number(omr || 0);
    if (budgetMeta.currency === 'OMR') return `${clean.toFixed(2)} OMR`;
    const conv = convertFromOmr(clean, budgetMeta.currency, budgetMeta.customExchangeRate);
    return `${clean.toFixed(2)} OMR (≈ ${budgetMeta.symbol}${conv.toFixed(2)})`;
  };

  const bRows: Array<[string, number]> = [
    ['Accommodation & Camps', trip.budget.accommodation],
    ['Transportation & Fuel', trip.budget.transportation],
    ['Food & Omani Dining', trip.budget.food],
    ['Guided Tours & Activities', trip.budget.activities],
    ['Tickets & Permits', trip.budget.tickets],
    ['Shopping & Souqs', trip.budget.shopping],
    ['Miscellaneous', trip.budget.miscellaneous],
  ];

  // Two-column compact budget layout inside card
  const colW = (contentW - 72) / 2;
  bRows.forEach(([label, val], idx) => {
    const col = idx < 4 ? 0 : 1;
    const row = idx < 4 ? idx : idx - 4;
    const rx = pad + 24 + col * (colW + 24);
    const ry = curY + 78 + row * 34;

    ctx.fillStyle = '#4E5D6C';
    ctx.font = '15px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, rx, ry);

    ctx.fillStyle = '#0B2538';
    ctx.font = 'bold 15px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(fmtAmt(val), rx + colW, ry);
    ctx.textAlign = 'left';
  });

  // Rate disclosure strip inside budget card
  const discY = curY + 220;
  ctx.fillStyle = '#F1ECE1';
  drawRoundedRect(ctx, pad + 20, discY, contentW - 40, disclosureLines.length * 22 + 22, 8);
  ctx.fill();
  ctx.fillStyle = '#4E5D6C';
  ctx.font = '14px system-ui, -apple-system, sans-serif';
  disclosureLines.forEach((line, i) => {
    ctx.fillText(line, pad + 34, discY + 24 + i * 22);
  });

  // Day-by-Day Itinerary Section
  curY += budgetCardH + 38;
  ctx.fillStyle = '#0B2538';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText('Day-by-Day Expedition Schedule', pad, curY);
  curY += 26;

  dayBlocks.forEach((block) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#E2DBD0';
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, pad, curY, contentW, block.height, 14);
    ctx.fill();
    ctx.stroke();

    // Navy Day Header
    ctx.fillStyle = '#0B2538';
    drawRoundedRect(ctx, pad, curY, contentW, 46, 12);
    ctx.fill();
    ctx.fillRect(pad, curY + 34, contentW, 12);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(block.heading, pad + 22, curY + 29);

    ctx.fillStyle = '#E8D5B5';
    ctx.font = '14px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(block.route, pad + contentW - 22, curY + 29);
    ctx.textAlign = 'left';

    let innerY = curY + 72;

    if (block.warningLines.length > 0) {
      ctx.fillStyle = '#9A3412';
      ctx.font = 'bold 14px system-ui, -apple-system, sans-serif';
      block.warningLines.forEach((wl) => {
        ctx.fillText(wl, pad + 24, innerY);
        innerY += 22;
      });
      innerY += 8;
    }

    if (block.stayLine) {
      ctx.fillStyle = '#0F766E';
      ctx.font = 'bold 15px system-ui, -apple-system, sans-serif';
      ctx.fillText(block.stayLine, pad + 24, innerY);
      innerY += 28;
    }

    if (block.notesLines.length > 0) {
      ctx.fillStyle = '#4E5D6C';
      ctx.font = 'italic 15px system-ui, -apple-system, sans-serif';
      block.notesLines.forEach((nl) => {
        ctx.fillText(nl, pad + 24, innerY);
        innerY += 22;
      });
      innerY += 10;
    }

    if (block.itemsLines.length === 0) {
      ctx.fillStyle = '#64748B';
      ctx.font = '15px system-ui, -apple-system, sans-serif';
      ctx.fillText('No scheduled stops added for this day.', pad + 24, innerY);
    } else {
      ctx.fillStyle = '#18222B';
      ctx.font = '16px system-ui, -apple-system, sans-serif';
      block.itemsLines.forEach((lines) => {
        lines.forEach((l) => {
          ctx.fillText(l, pad + 24, innerY);
          innerY += 24;
        });
        innerY += 8;
      });
    }

    curY += block.height + 20;
  });

  if (generalNotesLines.length > 0) {
    ctx.fillStyle = '#F1ECE1';
    ctx.strokeStyle = '#E2DBD0';
    drawRoundedRect(ctx, pad, curY, contentW, notesBoxH - 18, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0B2538';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText('General Expedition Notes', pad + 24, curY + 32);
    ctx.fillStyle = '#18222B';
    ctx.font = '15px system-ui, -apple-system, sans-serif';
    generalNotesLines.forEach((nl, i) => {
      ctx.fillText(nl, pad + 24, curY + 58 + i * 24);
    });
    curY += notesBoxH;
  }

  // Footer
  ctx.fillStyle = '#4E5D6C';
  ctx.font = '14px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    'Generated by OMAN — Beyond the Ordinary · Sultanate Travel Planner',
    width / 2,
    totalHeight - 30
  );
  ctx.textAlign = 'left';

  const filename = makeSafeFilename(trip.name, 'oman-itinerary', 'png');
  await new Promise<void>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          triggerBlobDownload(blob, filename);
          resolve();
          return;
        }
        try {
          const dataUrl = canvas.toDataURL('image/png');
          const link = document.createElement('a');
          link.href = dataUrl;
          link.download = filename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          resolve();
        } catch (err) {
          reject(err);
        }
      },
      'image/png',
      1
    );
  });

  return filename;
}

/**
 * Generates and downloads a crisp PDF version of the Omani Packing Checklist.
 */
export function downloadPackingChecklistPdf(items: PackingExportItem[]): string {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentW = pageW - margin * 2;
  let y = 16;

  doc.setFillColor(11, 37, 56);
  doc.rect(0, 0, pageW, 30, 'F');
  doc.setFillColor(184, 134, 59);
  doc.rect(0, 30, pageW, 1.5, 'F');

  doc.setTextColor(232, 213, 181);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('OMAN - BEYOND THE ORDINARY', margin, 11);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.text('Omani Expedition Packing Checklist', margin, 21);

  y = 40;
  const packed = items.filter((i) => i.isPacked).length;
  doc.setTextColor(15, 118, 110);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`Readiness: ${packed} of ${items.length} items packed`, margin, y);
  y += 8;

  items.forEach((item) => {
    const title = pdfSafeText(
      `[${item.isPacked ? 'X' : ' '}] ${item.name}${item.essential ? ' (Required)' : ''}`
    );
    const notesLines = doc.splitTextToSize(pdfSafeText(item.notes), contentW - 8);
    const blockH = 7 + notesLines.length * 4;
    if (y + blockH > pageH - 16) {
      doc.addPage();
      y = 16;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(11, 37, 56);
    doc.text(title, margin, y);
    y += 4.5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(78, 93, 108);
    doc.text(notesLines, margin + 5, y);
    y += notesLines.length * 4 + 3;
  });

  const filename = 'oman-packing-checklist.pdf';
  doc.save(filename);
  return filename;
}

/**
 * Generates and downloads a PNG image of the Omani Packing Checklist.
 */
export async function downloadPackingChecklistImage(
  items: PackingExportItem[]
): Promise<string> {
  const width = 1080;
  const scale = 2;
  const pad = 48;
  const contentW = width - pad * 2;
  const rowH = 66;
  const totalHeight = 175 + items.length * rowH + 64;

  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = totalHeight * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable.');
  ctx.scale(scale, scale);

  ctx.fillStyle = '#F9F7F2';
  ctx.fillRect(0, 0, width, totalHeight);

  ctx.fillStyle = '#0B2538';
  ctx.fillRect(0, 0, width, 128);
  ctx.fillStyle = '#B8863B';
  ctx.fillRect(0, 128, width, 5);

  ctx.fillStyle = '#E8D5B5';
  ctx.font = 'bold 13px system-ui, -apple-system, sans-serif';
  ctx.fillText('OMAN — BEYOND THE ORDINARY', pad, 44);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('Omani Expedition Packing Checklist', pad, 92);

  const packed = items.filter((i) => i.isPacked).length;
  ctx.fillStyle = '#0F766E';
  ctx.font = 'bold 16px system-ui, -apple-system, sans-serif';
  ctx.fillText(`${packed} of ${items.length} items packed`, pad, 162);

  let y = 186;
  items.forEach((item) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#E2DBD0';
    ctx.lineWidth = 1;
    drawRoundedRect(ctx, pad, y, contentW, rowH - 8, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = item.isPacked ? '#0F766E' : '#0B2538';
    ctx.font = 'bold 16px system-ui, -apple-system, sans-serif';
    const check = item.isPacked ? '☑' : '☐';
    ctx.fillText(
      `${check} ${item.name}${item.essential ? ' · Required' : ''}`,
      pad + 18,
      y + 24
    );

    ctx.fillStyle = '#4E5D6C';
    ctx.font = '13px system-ui, -apple-system, sans-serif';
    ctx.fillText(item.notes.slice(0, 105), pad + 40, y + 45);
    y += rowH;
  });

  const filename = 'oman-packing-checklist.png';
  await new Promise<void>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        triggerBlobDownload(blob, filename);
        resolve();
        return;
      }
      try {
        const link = document.createElement('a');
        link.href = canvas.toDataURL('image/png');
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        resolve();
      } catch (err) {
        reject(err);
      }
    }, 'image/png');
  });
  return filename;
}
