'use strict';

// Official Belastingdienst 2025 & 2026 ZZP constants (under AOW age).
const TAX_YEARS = Object.freeze({
  '2025': Object.freeze({
    zelfstandigenaftrek: 2470,
    startersaftrek: 2123,
    mkbRate: 0.127,
    maxDeductionRate: 0.3748,
    brackets: Object.freeze([
      Object.freeze({ limit: 38441, rate: 0.3582 }),
      Object.freeze({ limit: 76817, rate: 0.3748 }),
      Object.freeze({ limit: Infinity, rate: 0.4950 })
    ]),
    ahk: Object.freeze({ max: 3068, start: 28406, end: 76817, slope: 0.06337 }),
    arbeidskorting: Object.freeze([
      Object.freeze({ upTo: 12169, base: 0, rate: 0.08053, prevLimit: 0 }),
      Object.freeze({ upTo: 26288, base: 980, rate: 0.30030, prevLimit: 12169 }),
      Object.freeze({ upTo: 43071, base: 5220, rate: 0.02258, prevLimit: 26288 }),
      Object.freeze({ upTo: 129078, base: 5599, rate: -0.06510, prevLimit: 43071 }),
      Object.freeze({ upTo: Infinity, base: 0, rate: 0, prevLimit: 129078 })
    ]),
    zvw: Object.freeze({ rate: 0.0526, maxIncome: 75864 })
  }),
  '2026': Object.freeze({
    zelfstandigenaftrek: 1200,
    startersaftrek: 2123,
    mkbRate: 0.127,
    maxDeductionRate: 0.3756,
    brackets: Object.freeze([
      Object.freeze({ limit: 38883, rate: 0.3575 }),
      Object.freeze({ limit: 78426, rate: 0.3756 }),
      Object.freeze({ limit: Infinity, rate: 0.4950 })
    ]),
    ahk: Object.freeze({ max: 3115, start: 29736, end: 78426, slope: 0.06398 }),
    arbeidskorting: Object.freeze([
      Object.freeze({ upTo: 11965, base: 0, rate: 0.08324, prevLimit: 0 }),
      Object.freeze({ upTo: 25845, base: 996, rate: 0.31009, prevLimit: 11965 }),
      Object.freeze({ upTo: 45592, base: 5300, rate: 0.01950, prevLimit: 25845 }),
      Object.freeze({ upTo: 132920, base: 5685, rate: -0.06510, prevLimit: 45592 }),
      Object.freeze({ upTo: Infinity, base: 0, rate: 0, prevLimit: 132920 })
    ]),
    zvw: Object.freeze({ rate: 0.0485, maxIncome: 79409 })
  })
});

const KOR_LIMIT = 20000;
const CURVE_MAX_PROFIT = 120000;

function clampNumber(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function normalizeConfig(raw = {}) {
  const year = raw.year === '2025' ? '2025' : '2026';
  const revenue = Math.round(clampNumber(raw.revenue, 0, 300000, 48000));
  const costs = Math.round(clampNumber(raw.costs, 0, 300000, 6000));
  const hoursMet = raw.hoursMet !== undefined ? Boolean(raw.hoursMet) : true;
  const starter = hoursMet && Boolean(raw.starter);
  return { year, revenue, costs, hoursMet, starter };
}

function computeBox1Tax(taxableIncome, brackets) {
  let remaining = Math.max(0, taxableIncome);
  let prev = 0;
  let tax = 0;
  for (const b of brackets) {
    if (remaining <= 0) break;
    const span = b.limit === Infinity ? remaining : Math.min(remaining, b.limit - prev);
    tax += span * b.rate;
    remaining -= span;
    prev = b.limit;
  }
  return tax;
}

function computeAhk(verzamelinkomen, ahk) {
  if (verzamelinkomen <= ahk.start) return ahk.max;
  if (verzamelinkomen > ahk.end) return 0;
  return Math.max(0, ahk.max - ahk.slope * (verzamelinkomen - ahk.start));
}

function computeArbeidskorting(arbeidsinkomen, table) {
  if (arbeidsinkomen <= 0) return 0;
  for (const row of table) {
    if (arbeidsinkomen <= row.upTo) {
      return Math.max(0, row.base + row.rate * (arbeidsinkomen - row.prevLimit));
    }
  }
  return 0;
}

function evaluateProfit(grossProfit, year, hoursMet, starter) {
  const params = TAX_YEARS[year] || TAX_YEARS['2026'];
  const profit = Math.max(0, Number(grossProfit) || 0);

  const potentialZelfstandigen = hoursMet ? params.zelfstandigenaftrek : 0;
  const potentialStarter = hoursMet && starter ? params.startersaftrek : 0;
  const zelfstandigenaftrek = Math.min(profit, potentialZelfstandigen);
  const startersaftrek = Math.min(Math.max(0, profit - zelfstandigenaftrek), potentialStarter);
  const ondernemersaftrek = zelfstandigenaftrek + startersaftrek;

  const profitAfterOnd = Math.max(0, profit - ondernemersaftrek);
  const mkbVrijstelling = profitAfterOnd * params.mkbRate;
  const totalDeductions = ondernemersaftrek + mkbVrijstelling;
  const taxableProfit = Math.max(0, profitAfterOnd - mkbVrijstelling);

  const box1Gross = computeBox1Tax(taxableProfit, params.brackets);
  const topThreshold = params.brackets[1].limit;
  const deductionInTopBracket = Math.max(0, profit - topThreshold) - Math.max(0, taxableProfit - topThreshold);
  const aftrekBeperking = deductionInTopBracket * (0.4950 - params.maxDeductionRate);

  const ahk = computeAhk(taxableProfit, params.ahk);
  const arbeidskorting = computeArbeidskorting(profit, params.arbeidskorting);
  const totalCredits = ahk + arbeidskorting;

  const incomeTax = Math.max(0, box1Gross + aftrekBeperking - totalCredits);
  const zvwBase = Math.min(taxableProfit, params.zvw.maxIncome);
  const zvw = zvwBase * params.zvw.rate;
  const totalTax = incomeTax + zvw;
  const netIncome = Math.max(0, profit - totalTax);
  const effectiveRate = profit > 0 ? (totalTax / profit) * 100 : 0;

  return {
    year,
    grossProfit: profit,
    zelfstandigenaftrek,
    startersaftrek,
    ondernemersaftrek,
    mkbVrijstelling,
    totalDeductions,
    taxableProfit,
    box1Gross,
    aftrekBeperking,
    ahk,
    arbeidskorting,
    totalCredits,
    incomeTax,
    zvwBase,
    zvw,
    totalTax,
    netIncome,
    monthlyNet: netIncome / 12,
    effectiveRate
  };
}

function buildProfitCurve(config) {
  const points = [];
  for (let p = 0; p <= CURVE_MAX_PROFIT; p += 2000) {
    const res = evaluateProfit(p, config.year, config.hoursMet, config.starter);
    points.push({ profit: p, net: res.netIncome, totalTax: res.totalTax });
  }
  return points;
}

function evaluateZzpTax(rawConfig = {}) {
  const config = normalizeConfig(rawConfig);
  const grossProfit = Math.max(0, config.revenue - config.costs);
  const current = evaluateProfit(grossProfit, config.year, config.hoursMet, config.starter);
  const otherYear = config.year === '2026' ? '2025' : '2025';
  const compare2025 = evaluateProfit(grossProfit, '2025', config.hoursMet, config.starter);
  const compare2026 = evaluateProfit(grossProfit, '2026', config.hoursMet, config.starter);

  const korHeadroom = KOR_LIMIT - config.revenue;
  const korPct = Math.min(100, Math.max(0, (config.revenue / KOR_LIMIT) * 100));
  const korStatus = config.revenue > KOR_LIMIT
    ? 'over'
    : config.revenue >= 17000
      ? 'near'
      : 'eligible';

  return {
    config,
    params: TAX_YEARS[config.year],
    ...current,
    korLimit: KOR_LIMIT,
    korHeadroom,
    korPct,
    korStatus,
    delta2026vs2025: compare2026.netIncome - compare2025.netIncome,
    otherYear,
    curve: buildProfitCurve(config)
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    TAX_YEARS,
    KOR_LIMIT,
    CURVE_MAX_PROFIT,
    normalizeConfig,
    evaluateProfit,
    evaluateZzpTax
  };
}
