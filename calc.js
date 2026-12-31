'use strict';

// Thin deterministic adapter backed by calculator-kit (single source of truth:
// tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js).
(function (root) {
  const CK = (typeof module !== 'undefined' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module !== 'undefined' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('nl-zzp-tax: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const ENGINE = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    region: 'NL',
    taxYear: '2025-2026',
    effectiveFrom: '2025-01-01',
    effectiveTo: '2026-12-31',
    reviewDue: '2027-01-01',
    authority: 'Belastingdienst (Netherlands Tax Administration)',
    officialUrl: 'https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/zakelijk/winst/inkomstenbelasting/inkomstenbelasting_voor_ondernemers/ondernemersaftrek/zelfstandigenaftrek',
    timeZone: 'Europe/Amsterdam'
  });

  function buildTaxYearView(paramKey) {
    const p = DESC.params[paramKey];
    const b1 = p.box1Tiers;
    return Object.freeze({
      zelfstandigenaftrek: Number(p.zaCents) / 100,
      startersaftrek: Number(p.saCents) / 100,
      mkbRate: Number(p.mkbRatePer1000) / 1000,
      maxDeductionRate: (4950 - Number(p.aftrekLimitDiffBps)) / 10000,
      brackets: Object.freeze([
        Object.freeze({ limit: Number(b1[0].upTo), rate: Number(b1[0].rateNum) / 10000 }),
        Object.freeze({ limit: Number(b1[1].upTo), rate: Number(b1[1].rateNum) / 10000 }),
        Object.freeze({ limit: Infinity, rate: Number(b1[2].rateNum) / 10000 })
      ]),
      ahk: Object.freeze({
        max: Number(p.ahkMaxCents) / 100,
        start: Number(p.ahkStartCents) / 100,
        end: Number(p.ahkEndCents) / 100,
        slope: Number(p.ahkSlope100k) / 100000
      }),
      arbeidskorting: Object.freeze([
        Object.freeze({ upTo: Number(p.akR1UpToCents) / 100, base: 0, rate: Number(p.akR1Rate100k) / 100000, prevLimit: 0 }),
        Object.freeze({ upTo: Number(p.akR2UpToCents) / 100, base: Number(p.akR2BaseCents) / 100, rate: Number(p.akR2Rate100k) / 100000, prevLimit: Number(p.akR1UpToCents) / 100 }),
        Object.freeze({ upTo: Number(p.akR3UpToCents) / 100, base: Number(p.akR3BaseCents) / 100, rate: Number(p.akR3Rate100k) / 100000, prevLimit: Number(p.akR2UpToCents) / 100 }),
        Object.freeze({ upTo: Number(p.akR4UpToCents) / 100, base: Number(p.akR4BaseCents) / 100, rate: -Number(p.akR4NegRate100k) / 100000, prevLimit: Number(p.akR3UpToCents) / 100 }),
        Object.freeze({ upTo: Infinity, base: 0, rate: 0, prevLimit: Number(p.akR4UpToCents) / 100 })
      ]),
      zvw: Object.freeze({
        rate: Number(p.zvwRateBps) / 10000,
        maxIncome: Number(p.zvwMaxIncomeCents) / 100
      })
    });
  }

  // Derived strictly from descriptor params (no duplicate constant tables).
  const TAX_YEARS = Object.freeze({
    '2025': buildTaxYearView('nl2025'),
    '2026': buildTaxYearView('nl2026')
  });

  const KOR_LIMIT = Number(DESC.params.nl2026.korLimitCents) / 100;
  const CURVE_MAX_PROFIT = 120000;
  const YEAR_EVAL_DATE = Object.freeze({
    '2025': '2025-06-01',
    '2026': '2026-06-01'
  });

  function clampNumber(value, min, max, fallback) {
    const num = Number(value);
    if (!Number.isFinite(num)) return fallback;
    return Math.min(max, Math.max(min, num));
  }

  function toEurStr(value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return '0';
    if (Number.isInteger(num)) return String(num);
    return num.toFixed(2);
  }

  function centsToEur(bigVal) {
    return Number(bigVal) / 100;
  }

  function normalizeConfig(raw = {}) {
    const year = raw.year === '2025' ? '2025' : '2026';
    const revenue = Math.round(clampNumber(raw.revenue, 0, 300000, 48000));
    const costs = Math.round(clampNumber(raw.costs, 0, 300000, 6000));
    const hasHoursNum = raw.hoursWorked !== undefined && Number.isFinite(Number(raw.hoursWorked));
    const hoursWorked = hasHoursNum
      ? Math.round(clampNumber(raw.hoursWorked, 0, 8760, 1400))
      : null;
    const hoursMet = hasHoursNum
      ? hoursWorked >= 1225
      : (raw.hoursMet !== undefined ? Boolean(raw.hoursMet) : true);
    const starter = hoursMet && Boolean(raw.starter);
    return { year, revenue, costs, hoursMet, starter };
  }

  function evalViaEngine(revenueEur, costsEur, year, hoursWorked, starter, now) {
    const evalDate = YEAR_EVAL_DATE[year === '2025' ? '2025' : '2026'];
    const res = ENGINE.evaluate({
      revenue: toEurStr(revenueEur),
      costs: toEurStr(costsEur),
      hoursWorked: String(hoursWorked),
      isStarter: Boolean(starter)
    }, { evaluationDate: evalDate, now: now || new Date() });

    if (!res || !res.actionsAllowed || !res.snapshot) {
      throw new Error('calculator-kit evaluation failed: ' + (res?.reason || 'unknown'));
    }
    return res;
  }

  function mapEngineSnapshot(snap, year) {
    const out = snap.outputs;
    return {
      year,
      ruleSetId: snap.ruleSetId,
      grossProfit: centsToEur(out.grossProfitEur),
      zelfstandigenaftrek: centsToEur(out.zelfstandigenaftrek),
      startersaftrek: centsToEur(out.startersaftrek),
      ondernemersaftrek: centsToEur(out.ondernemersaftrek),
      mkbVrijstelling: centsToEur(out.mkbExemptionEur),
      totalDeductions: centsToEur(out.totalDeductionsEur),
      taxableProfit: centsToEur(out.taxableProfitBox1Eur),
      box1Gross: centsToEur(out.box1GrossEur),
      aftrekBeperking: centsToEur(out.aftrekBeperkingEur),
      ahk: centsToEur(out.ahkEur),
      arbeidskorting: centsToEur(out.arbeidskortingEur),
      totalCredits: centsToEur(out.totalCreditsEur),
      incomeTax: centsToEur(out.incomeTaxEur),
      zvwBase: centsToEur(out.zvwBaseEur),
      zvw: centsToEur(out.zvwEur),
      totalTax: centsToEur(out.totalTaxEur),
      netIncome: centsToEur(out.netIncomeEur),
      monthlyNet: centsToEur(out.monthlyNetEur),
      effectiveRate: Number(out.effectiveRateBps) / 100,
      korHeadroom: centsToEur(out.korHeadroomEur),
      korPct: Number(out.korPctBps) / 100,
      korStatus: out.korStatus,
      reviewNotice: snap.reviewNotice
    };
  }

  function evaluateProfit(grossProfit, year, hoursMet, starter) {
    const normYear = year === '2025' ? '2025' : '2026';
    const gp = Number(grossProfit) || 0;
    const rev = gp >= 0 ? Math.min(300000, gp) : 0;
    const cost = gp < 0 ? Math.min(300000, Math.abs(gp)) : 0;
    const hours = typeof hoursMet === 'number' ? Math.round(clampNumber(hoursMet, 0, 8760, 1400)) : (hoursMet ? 1400 : 0);
    const res = evalViaEngine(rev, cost, normYear, hours, starter);
    return mapEngineSnapshot(res.snapshot, normYear);
  }

  const curveCache = new Map();

  function buildProfitCurve(config) {
    const key = `${config.year}|${config.hoursMet ? 1 : 0}|${config.starter ? 1 : 0}`;
    if (curveCache.has(key)) return curveCache.get(key);
    const points = [];
    for (let p = 0; p <= CURVE_MAX_PROFIT; p += 2000) {
      const res = evaluateProfit(p, config.year, config.hoursMet, config.starter);
      points.push({ profit: p, net: res.netIncome, totalTax: res.totalTax });
    }
    const frozen = Object.freeze(points);
    curveCache.set(key, frozen);
    return frozen;
  }

  function evaluateZzpTax(rawConfig = {}, options = {}) {
    const config = normalizeConfig(rawConfig);
    const hours = (rawConfig && rawConfig.hoursWorked !== undefined && Number.isFinite(Number(rawConfig.hoursWorked)))
      ? Math.round(clampNumber(rawConfig.hoursWorked, 0, 8760, 1400))
      : (config.hoursMet ? 1400 : 0);
    const now = options.now || new Date();
    const curRes = evalViaEngine(config.revenue, config.costs, config.year, hours, config.starter, now);
    const mapped = mapEngineSnapshot(curRes.snapshot, config.year);
    const cmp2025 = mapEngineSnapshot(evalViaEngine(config.revenue, config.costs, '2025', hours, config.starter, now).snapshot, '2025');
    const cmp2026 = mapEngineSnapshot(evalViaEngine(config.revenue, config.costs, '2026', hours, config.starter, now).snapshot, '2026');

    return {
      config,
      params: TAX_YEARS[config.year],
      ...mapped,
      korLimit: KOR_LIMIT,
      delta2026vs2025: (Math.round(cmp2026.netIncome * 100) - Math.round(cmp2025.netIncome * 100)) / 100,
      otherYear: '2025',
      curve: buildProfitCurve(config)
    };
  }

  function getLawReviewNotice(now = new Date()) {
    return CK.checkLawReviewDue(LAW_META, now);
  }

  const api = {
    LAW_META,
    TAX_YEARS,
    KOR_LIMIT,
    CURVE_MAX_PROFIT,
    normalizeConfig,
    evaluateProfit,
    evaluateZzpTax,
    getLawReviewNotice
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.LAW_META = LAW_META;
    root.TAX_YEARS = TAX_YEARS;
    root.KOR_LIMIT = KOR_LIMIT;
    root.CURVE_MAX_PROFIT = CURVE_MAX_PROFIT;
    root.normalizeConfig = normalizeConfig;
    root.evaluateProfit = evaluateProfit;
    root.evaluateZzpTax = evaluateZzpTax;
    root.getLawReviewNotice = getLawReviewNotice;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
