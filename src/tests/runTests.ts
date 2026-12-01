import assert from 'node:assert/strict';
import {
  DESTINATIONS,
  ACTIVITIES,
  ACCOMMODATIONS,
  SAMPLE_ITINERARIES,
} from '../data/omanData';
import {
  calculateHaversineKm,
  estimateRoadTransition,
  generateBalancedItineraryDays,
  calculateBudgetSummary,
  estimateDefaultBudgetOmr,
  convertFromOmr,
  resolveCurrencyRateInfo,
} from '../utils/tripCalculations';

function runTestSuite() {
  console.log('==============================================================');
  console.log('OMAN — Beyond the Ordinary | Unit & Integration Verification');
  console.log('==============================================================');

  // Test 1: Verify all 14 destinations exist across all 11 official Omani governorates
  const requiredSlugs = [
    'muscat',
    'salalah',
    'nizwa',
    'sur',
    'sohar',
    'jebel-akhdar',
    'wahiba-sands',
    'wadi-shab',
    'musandam',
    'ras-al-jinz',
    'rustaq-nakhal',
    'ibri-bat',
    'al-buraimi',
    'barr-al-hikman',
  ];
  const coveredGovernorates = new Set<string>();
  for (const slug of requiredSlugs) {
    const found = DESTINATIONS.find((d) => d.slug === slug);
    assert.ok(found, `Missing required destination: ${slug}`);
    assert.ok(
      found.coordinates[0] > 16 && found.coordinates[0] < 27,
      `Invalid latitude for ${slug}`
    );
    assert.ok(
      found.coordinates[1] > 53 && found.coordinates[1] < 60,
      `Invalid longitude for ${slug}`
    );
    coveredGovernorates.add(found.governorate);
  }
  assert.equal(coveredGovernorates.size, 11, 'All 11 Omani governorates must be covered');
  console.log('✅ PASS: All 14 destinations and 11 Omani governorates verified with accurate coordinates.');

  // Test 2: Haversine & Realistic Road Transition warnings
  const muscatToWadiShab = estimateRoadTransition('muscat', 'wadi-shab');
  assert.ok(muscatToWadiShab.distanceKm > 120 && muscatToWadiShab.distanceKm < 220);
  assert.equal(muscatToWadiShab.isUnrealisticSingleDay, false);

  const muscatToSalalah = estimateRoadTransition('muscat', 'salalah');
  assert.ok(muscatToSalalah.distanceKm > 800);
  assert.equal(muscatToSalalah.isUnrealisticSingleDay, true);
  assert.ok(muscatToSalalah.warningMessage?.includes('Long-distance transition'));
  console.log('✅ PASS: Geodetic road distance and unrealistic single-day schedule warnings verified.');

  // Test 3: Automatic Itinerary Day Distribution & Invalid-Date Resilience
  const days = generateBalancedItineraryDays(
    '2026-11-10',
    '2026-11-14',
    ['muscat', 'wadi-shab', 'wahiba-sands', 'nizwa', 'jebel-akhdar'],
    'Balanced'
  );
  assert.equal(days.length, 5);
  assert.equal(days[0].dayNumber, 1);
  assert.equal(days[0].destinationId, 'muscat');
  assert.equal(days[4].dayNumber, 5);
  assert.equal(days[4].destinationId, 'jebel-akhdar');

  const safeFallbackDays = generateBalancedItineraryDays('', '', ['muscat'], 'Balanced');
  assert.ok(safeFallbackDays.length >= 1);
  assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(safeFallbackDays[0].date));
  console.log('✅ PASS: Multi-day itinerary distribution and empty-date resilience verified.');

  // Test 4: OMR Budget Calculations, Currency Conversion & Rate Source Disclosure
  const defaultBudget = estimateDefaultBudgetOmr(5, 2, 0, 'Mid-Range', '4x4 Rental SUV');
  const summaryOmr = calculateBudgetSummary(defaultBudget, 1000, 2, 0, 5, 'OMR');
  assert.ok(summaryOmr.totalOmr > 0);
  assert.equal(summaryOmr.costPerTravelerOmr, Number((summaryOmr.totalOmr / 2).toFixed(2)));
  assert.equal(summaryOmr.dailyCostOmr, Number((summaryOmr.totalOmr / 5).toFixed(2)));
  assert.equal(summaryOmr.remainingBudgetOmr, Number((1000 - summaryOmr.totalOmr).toFixed(2)));
  assert.ok(summaryOmr.rateSourceLabel.length > 0 && summaryOmr.rateDisclosure.length > 0);

  const summaryUsd = calculateBudgetSummary(defaultBudget, 1000, 2, 0, 5, 'USD');
  assert.equal(
    summaryUsd.totalConverted,
    Number((summaryOmr.totalOmr * 2.6).toFixed(2))
  );
  assert.equal(summaryUsd.isCustomRate, false);
  assert.ok(summaryUsd.rateSourceLabel.includes('Central Bank of Oman'));

  const summaryCustomRate = calculateBudgetSummary(defaultBudget, 500, 2, 0, 5, 'EUR', 2.5);
  assert.equal(summaryCustomRate.isCustomRate, true);
  assert.equal(
    summaryCustomRate.totalConverted,
    Number((summaryOmr.totalOmr * 2.5).toFixed(2))
  );
  assert.ok(summaryCustomRate.rateSourceLabel.includes('User Custom Rate Override'));

  assert.equal(convertFromOmr(100, 'USD'), 260);
  assert.equal(convertFromOmr(100, 'EUR', -5), 241); // invalid custom rate safely ignored
  assert.equal(resolveCurrencyRateInfo('OMR', 5).isCustomRate, false);
  console.log('✅ PASS: OMR budget total, currency conversions, and rate source disclosures verified.');

  // Test 5: Verify Sample Itineraries, Activities, and Accommodations integrity
  assert.equal(SAMPLE_ITINERARIES.length, 5);
  assert.ok(ACTIVITIES.length >= 12);
  assert.ok(ACCOMMODATIONS.length >= 7);
  console.log('✅ PASS: Sample itineraries, activities, and accommodations catalog verified.');
}

runTestSuite();
