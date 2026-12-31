'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "nl-zzp-tax",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "NL",
    "jurisdiction": "NL-National",
    "taxYear": "2025-2026",
    "effectiveFrom": "2025-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Belastingdienst (Netherlands Tax Administration)",
    "officialUrl": "https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/zakelijk/winst/inkomstenbelasting/inkomstenbelasting_voor_ondernemers/ondernemersaftrek/zelfstandigenaftrek",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Amsterdam",
    "sources": [
      "Belastingdienst — Zelfstandigenaftrek (2025: EUR 2,470; 2026: EUR 1,200 at >= 1,225 hours) & Startersaftrek (EUR 2,123)",
      "Belastingdienst — MKB-winstvrijstelling (12.7% after ondernemersaftrek; no 1,225-hour requirement)",
      "Belastingdienst — Box 1 tarieven, aftrekbeperking, Algemene heffingskorting, Arbeidskorting & Bijdrage Zvw (2025 & 2026, under AOW age)",
      "Belastingdienst — Kleineondernemersregeling (KOR) EUR 20,000 annual turnover VAT exemption threshold"
    ],
    "exclusions": [
      "Assumes single ZZP business profit with no other Box 1 employment income, Box 2/3 income, eigenwoningforfait, or AOW retirement age status"
    ],
    "assumptions": [
      "Amounts are in EUR rounded half-up to 2 decimal places (r2) per Wet IB 2001 / LAW-SPEC.md; loss years preserve signed negative grossProfit and netIncome with EUR 0 tax"
    ]
  },
  "ruleSets": [
    {
      "id": "nl-zzp-2025",
      "from": "2025-01-01",
      "toExclusive": "2026-01-01",
      "paramsRef": "nl2025"
    },
    {
      "id": "nl-zzp-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "nl2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "revenue",
      "type": "money",
      "min": "0",
      "max": "30000000",
      "default": "48000",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "costs",
      "type": "money",
      "min": "0",
      "max": "30000000",
      "default": "6000",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "hoursWorked",
      "type": "integer",
      "min": "0",
      "max": "8760",
      "default": "1400",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "isStarter",
      "type": "boolean",
      "default": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "zzp-default-48k-6k",
      "kind": "synthetic",
      "values": {
        "revenue": "48000",
        "costs": "6000",
        "hoursWorked": "1400",
        "isStarter": false
      }
    },
    {
      "id": "zzp-law-spec-60k-starter",
      "kind": "synthetic",
      "values": {
        "revenue": "60000",
        "costs": "0",
        "hoursWorked": "1400",
        "isStarter": true
      }
    }
  ],
  "params": {
    "nl2025": {
      "maxAmountCents": "30000000",
      "maxHours": "8760",
      "hoursThreshold": "1225",
      "zaCents": "247000",
      "saCents": "212300",
      "mkbRatePer1000": "127",
      "topThresholdCents": "7681700",
      "aftrekLimitDiffBps": "1202",
      "box1Tiers": [
        {
          "upTo": "38441",
          "rateNum": "3582"
        },
        {
          "upTo": "76817",
          "rateNum": "3748"
        },
        {
          "upTo": null,
          "rateNum": "4950"
        }
      ],
      "ahkMaxCents": "306800",
      "ahkStartCents": "2840600",
      "ahkEndCents": "7681700",
      "ahkSlope100k": "6337",
      "akR1UpToCents": "1216900",
      "akR1Rate100k": "8053",
      "akR2UpToCents": "2628800",
      "akR2BaseCents": "98000",
      "akR2Rate100k": "30030",
      "akR3UpToCents": "4307100",
      "akR3BaseCents": "522000",
      "akR3Rate100k": "2258",
      "akR4UpToCents": "12907800",
      "akR4BaseCents": "559900",
      "akR4NegRate100k": "6510",
      "zvwRateBps": "526",
      "zvwMaxIncomeCents": "7586400",
      "korLimitCents": "2000000",
      "korNearCents": "1700000"
    },
    "nl2026": {
      "maxAmountCents": "30000000",
      "maxHours": "8760",
      "hoursThreshold": "1225",
      "zaCents": "120000",
      "saCents": "212300",
      "mkbRatePer1000": "127",
      "topThresholdCents": "7842600",
      "aftrekLimitDiffBps": "1194",
      "box1Tiers": [
        {
          "upTo": "38883",
          "rateNum": "3575"
        },
        {
          "upTo": "78426",
          "rateNum": "3756"
        },
        {
          "upTo": null,
          "rateNum": "4950"
        }
      ],
      "ahkMaxCents": "311500",
      "ahkStartCents": "2973600",
      "ahkEndCents": "7842600",
      "ahkSlope100k": "6398",
      "akR1UpToCents": "1196500",
      "akR1Rate100k": "8324",
      "akR2UpToCents": "2584500",
      "akR2BaseCents": "99600",
      "akR2Rate100k": "31009",
      "akR3UpToCents": "4559200",
      "akR3BaseCents": "530000",
      "akR3Rate100k": "1950",
      "akR4UpToCents": "13292000",
      "akR4BaseCents": "568500",
      "akR4NegRate100k": "6510",
      "zvwRateBps": "485",
      "zvwMaxIncomeCents": "7940900",
      "korLimitCents": "2000000",
      "korNearCents": "1700000"
    }
  },
  "nodes": [
    {
      "id": "checkedRevenue",
      "op": "round.clamp",
      "args": [
        "$in.revenue"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxAmountCents"
    },
    {
      "id": "checkedCosts",
      "op": "round.clamp",
      "args": [
        "$in.costs"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxAmountCents"
    },
    {
      "id": "checkedHours",
      "op": "round.clamp",
      "args": [
        "$in.hoursWorked"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxHours"
    },
    {
      "id": "grossProfitCents",
      "op": "math.sub",
      "args": [
        "$n.checkedRevenue",
        "$n.checkedCosts"
      ]
    },
    {
      "id": "isLoss",
      "op": "logic.lt",
      "args": [
        "$n.grossProfitCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "profitCents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.grossProfitCents"
      ]
    },
    {
      "id": "meetsHours",
      "op": "logic.gte",
      "args": [
        "$n.checkedHours",
        "$p.hoursThreshold"
      ]
    },
    {
      "id": "effectiveStarter",
      "op": "logic.and",
      "args": [
        "$n.meetsHours",
        "$in.isStarter"
      ]
    },
    {
      "id": "zaCap",
      "op": "math.min",
      "args": [
        "$n.profitCents",
        "$p.zaCents"
      ]
    },
    {
      "id": "zelfstandigenaftrek",
      "op": "logic.if",
      "args": [
        "$n.meetsHours",
        "$n.zaCap",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "rawAfterZa",
      "op": "math.sub",
      "args": [
        "$n.profitCents",
        "$n.zelfstandigenaftrek"
      ]
    },
    {
      "id": "profitAfterZa",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawAfterZa"
      ]
    },
    {
      "id": "saCap",
      "op": "math.min",
      "args": [
        "$n.profitAfterZa",
        "$p.saCents"
      ]
    },
    {
      "id": "startersaftrek",
      "op": "logic.if",
      "args": [
        "$n.effectiveStarter",
        "$n.saCap",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ondernemersaftrek",
      "op": "math.add",
      "args": [
        "$n.zelfstandigenaftrek",
        "$n.startersaftrek"
      ]
    },
    {
      "id": "rawAfterOa",
      "op": "math.sub",
      "args": [
        "$n.profitCents",
        "$n.ondernemersaftrek"
      ]
    },
    {
      "id": "profitAfterOa",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawAfterOa"
      ]
    },
    {
      "id": "mkbExemptionEur",
      "op": "math.mulDivRound",
      "args": [
        "$n.profitAfterOa",
        "$p.mkbRatePer1000",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "totalDeductionsEur",
      "op": "math.add",
      "args": [
        "$n.ondernemersaftrek",
        "$n.mkbExemptionEur"
      ]
    },
    {
      "id": "rawTaxable",
      "op": "math.sub",
      "args": [
        "$n.profitAfterOa",
        "$n.mkbExemptionEur"
      ]
    },
    {
      "id": "taxableProfitBox1Eur",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawTaxable"
      ]
    },
    {
      "id": "box1Gross",
      "op": "tier.progressive",
      "args": [
        "$n.taxableProfitBox1Eur",
        "$p.box1Tiers"
      ],
      "thresholdScale": {
        "int": "100"
      },
      "rateDenominator": 10000,
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "rawProfitAboveTop",
      "op": "math.sub",
      "args": [
        "$n.profitCents",
        "$p.topThresholdCents"
      ]
    },
    {
      "id": "profitAboveTop",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawProfitAboveTop"
      ]
    },
    {
      "id": "rawTaxableAboveTop",
      "op": "math.sub",
      "args": [
        "$n.taxableProfitBox1Eur",
        "$p.topThresholdCents"
      ]
    },
    {
      "id": "taxableAboveTop",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawTaxableAboveTop"
      ]
    },
    {
      "id": "deductionInTopBracket",
      "op": "math.sub",
      "args": [
        "$n.profitAboveTop",
        "$n.taxableAboveTop"
      ]
    },
    {
      "id": "aftrekBeperkingEur",
      "op": "math.mulDivRound",
      "args": [
        "$n.deductionInTopBracket",
        "$p.aftrekLimitDiffBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ahkInFullZone",
      "op": "logic.lte",
      "args": [
        "$n.taxableProfitBox1Eur",
        "$p.ahkStartCents"
      ]
    },
    {
      "id": "ahkAboveEnd",
      "op": "logic.gt",
      "args": [
        "$n.taxableProfitBox1Eur",
        "$p.ahkEndCents"
      ]
    },
    {
      "id": "rawAhkExcess",
      "op": "math.sub",
      "args": [
        "$n.taxableProfitBox1Eur",
        "$p.ahkStartCents"
      ]
    },
    {
      "id": "ahkExcess",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawAhkExcess"
      ]
    },
    {
      "id": "ahkReduction",
      "op": "math.mulDivRound",
      "args": [
        "$n.ahkExcess",
        "$p.ahkSlope100k",
        {
          "int": "100000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "rawAhkSlopeVal",
      "op": "math.sub",
      "args": [
        "$p.ahkMaxCents",
        "$n.ahkReduction"
      ]
    },
    {
      "id": "ahkSlopeVal",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawAhkSlopeVal"
      ]
    },
    {
      "id": "ahkNonFull",
      "op": "logic.if",
      "args": [
        "$n.ahkAboveEnd",
        {
          "int": "0"
        },
        "$n.ahkSlopeVal"
      ]
    },
    {
      "id": "ahkEur",
      "op": "logic.if",
      "args": [
        "$n.ahkInFullZone",
        "$p.ahkMaxCents",
        "$n.ahkNonFull"
      ]
    },
    {
      "id": "profitZeroOrNeg",
      "op": "logic.lte",
      "args": [
        "$n.profitCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "inAkR1",
      "op": "logic.lte",
      "args": [
        "$n.profitCents",
        "$p.akR1UpToCents"
      ]
    },
    {
      "id": "inAkR2",
      "op": "logic.lte",
      "args": [
        "$n.profitCents",
        "$p.akR2UpToCents"
      ]
    },
    {
      "id": "inAkR3",
      "op": "logic.lte",
      "args": [
        "$n.profitCents",
        "$p.akR3UpToCents"
      ]
    },
    {
      "id": "inAkR4",
      "op": "logic.lte",
      "args": [
        "$n.profitCents",
        "$p.akR4UpToCents"
      ]
    },
    {
      "id": "akR1Val",
      "op": "math.mulDivRound",
      "args": [
        "$n.profitCents",
        "$p.akR1Rate100k",
        {
          "int": "100000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "rawAkR2Span",
      "op": "math.sub",
      "args": [
        "$n.profitCents",
        "$p.akR1UpToCents"
      ]
    },
    {
      "id": "akR2Span",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawAkR2Span"
      ]
    },
    {
      "id": "akR2Add",
      "op": "math.mulDivRound",
      "args": [
        "$n.akR2Span",
        "$p.akR2Rate100k",
        {
          "int": "100000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "akR2Val",
      "op": "math.add",
      "args": [
        "$p.akR2BaseCents",
        "$n.akR2Add"
      ]
    },
    {
      "id": "rawAkR3Span",
      "op": "math.sub",
      "args": [
        "$n.profitCents",
        "$p.akR2UpToCents"
      ]
    },
    {
      "id": "akR3Span",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawAkR3Span"
      ]
    },
    {
      "id": "akR3Add",
      "op": "math.mulDivRound",
      "args": [
        "$n.akR3Span",
        "$p.akR3Rate100k",
        {
          "int": "100000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "akR3Val",
      "op": "math.add",
      "args": [
        "$p.akR3BaseCents",
        "$n.akR3Add"
      ]
    },
    {
      "id": "rawAkR4Span",
      "op": "math.sub",
      "args": [
        "$n.profitCents",
        "$p.akR3UpToCents"
      ]
    },
    {
      "id": "akR4Span",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawAkR4Span"
      ]
    },
    {
      "id": "akR4Sub",
      "op": "math.mulDivRound",
      "args": [
        "$n.akR4Span",
        "$p.akR4NegRate100k",
        {
          "int": "100000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "rawAkR4Val",
      "op": "math.sub",
      "args": [
        "$p.akR4BaseCents",
        "$n.akR4Sub"
      ]
    },
    {
      "id": "akR4Val",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawAkR4Val"
      ]
    },
    {
      "id": "akStep4",
      "op": "logic.if",
      "args": [
        "$n.inAkR4",
        "$n.akR4Val",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "akStep3",
      "op": "logic.if",
      "args": [
        "$n.inAkR3",
        "$n.akR3Val",
        "$n.akStep4"
      ]
    },
    {
      "id": "akStep2",
      "op": "logic.if",
      "args": [
        "$n.inAkR2",
        "$n.akR2Val",
        "$n.akStep3"
      ]
    },
    {
      "id": "akStep1",
      "op": "logic.if",
      "args": [
        "$n.inAkR1",
        "$n.akR1Val",
        "$n.akStep2"
      ]
    },
    {
      "id": "arbeidskortingEur",
      "op": "logic.if",
      "args": [
        "$n.profitZeroOrNeg",
        {
          "int": "0"
        },
        "$n.akStep1"
      ]
    },
    {
      "id": "totalCreditsEur",
      "op": "math.add",
      "args": [
        "$n.ahkEur",
        "$n.arbeidskortingEur"
      ]
    },
    {
      "id": "box1WithLimit",
      "op": "math.add",
      "args": [
        "$n.box1Gross",
        "$n.aftrekBeperkingEur"
      ]
    },
    {
      "id": "rawIncomeTax",
      "op": "math.sub",
      "args": [
        "$n.box1WithLimit",
        "$n.totalCreditsEur"
      ]
    },
    {
      "id": "incomeTaxEur",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawIncomeTax"
      ]
    },
    {
      "id": "zvwBaseEur",
      "op": "math.min",
      "args": [
        "$n.taxableProfitBox1Eur",
        "$p.zvwMaxIncomeCents"
      ]
    },
    {
      "id": "zvwEur",
      "op": "math.mulDivRound",
      "args": [
        "$n.zvwBaseEur",
        "$p.zvwRateBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "totalTaxEur",
      "op": "math.add",
      "args": [
        "$n.incomeTaxEur",
        "$n.zvwEur"
      ]
    },
    {
      "id": "rawNetPositive",
      "op": "math.sub",
      "args": [
        "$n.profitCents",
        "$n.totalTaxEur"
      ]
    },
    {
      "id": "netNonNeg",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawNetPositive"
      ]
    },
    {
      "id": "netIncomeEur",
      "op": "logic.if",
      "args": [
        "$n.isLoss",
        "$n.grossProfitCents",
        "$n.netNonNeg"
      ]
    },
    {
      "id": "monthlyNetEur",
      "op": "math.divRound",
      "args": [
        "$n.netIncomeEur",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "profitPositive",
      "op": "logic.gt",
      "args": [
        "$n.profitCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "rawEffRateBps",
      "op": "logic.if",
      "args": [
        "$n.profitPositive",
        "$n.profitCents",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "effRateCalc",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalTaxEur",
        {
          "int": "10000"
        },
        "$n.rawEffRateBps"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveRateBps",
      "op": "logic.if",
      "args": [
        "$n.profitPositive",
        "$n.effRateCalc",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "korHeadroomEur",
      "op": "math.sub",
      "args": [
        "$p.korLimitCents",
        "$n.checkedRevenue"
      ]
    },
    {
      "id": "rawKorPctBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedRevenue",
        {
          "int": "10000"
        },
        "$p.korLimitCents"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "korPctClampedLow",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawKorPctBps"
      ]
    },
    {
      "id": "korPctBps",
      "op": "math.min",
      "args": [
        {
          "int": "10000"
        },
        "$n.korPctClampedLow"
      ]
    },
    {
      "id": "korOver",
      "op": "logic.gt",
      "args": [
        "$n.checkedRevenue",
        "$p.korLimitCents"
      ]
    },
    {
      "id": "korNear",
      "op": "logic.gte",
      "args": [
        "$n.checkedRevenue",
        "$p.korNearCents"
      ]
    },
    {
      "id": "korNonOverStatus",
      "op": "logic.if",
      "args": [
        "$n.korNear",
        {
          "literal": "near"
        },
        {
          "literal": "eligible"
        }
      ]
    },
    {
      "id": "korStatus",
      "op": "logic.if",
      "args": [
        "$n.korOver",
        {
          "literal": "over"
        },
        "$n.korNonOverStatus"
      ]
    }
  ],
  "outputs": [
    {
      "id": "grossProfitEur",
      "ref": "$n.grossProfitCents",
      "type": "money"
    },
    {
      "id": "meetsHours",
      "ref": "$n.meetsHours",
      "type": "boolean"
    },
    {
      "id": "effectiveStarter",
      "ref": "$n.effectiveStarter",
      "type": "boolean"
    },
    {
      "id": "zelfstandigenaftrek",
      "ref": "$n.zelfstandigenaftrek",
      "type": "money"
    },
    {
      "id": "startersaftrek",
      "ref": "$n.startersaftrek",
      "type": "money"
    },
    {
      "id": "ondernemersaftrek",
      "ref": "$n.ondernemersaftrek",
      "type": "money"
    },
    {
      "id": "profitAfterOa",
      "ref": "$n.profitAfterOa",
      "type": "money"
    },
    {
      "id": "mkbExemptionEur",
      "ref": "$n.mkbExemptionEur",
      "type": "money"
    },
    {
      "id": "totalDeductionsEur",
      "ref": "$n.totalDeductionsEur",
      "type": "money"
    },
    {
      "id": "taxableProfitBox1Eur",
      "ref": "$n.taxableProfitBox1Eur",
      "type": "money"
    },
    {
      "id": "box1GrossEur",
      "ref": "$n.box1Gross",
      "type": "money"
    },
    {
      "id": "aftrekBeperkingEur",
      "ref": "$n.aftrekBeperkingEur",
      "type": "money"
    },
    {
      "id": "ahkEur",
      "ref": "$n.ahkEur",
      "type": "money"
    },
    {
      "id": "arbeidskortingEur",
      "ref": "$n.arbeidskortingEur",
      "type": "money"
    },
    {
      "id": "totalCreditsEur",
      "ref": "$n.totalCreditsEur",
      "type": "money"
    },
    {
      "id": "incomeTaxEur",
      "ref": "$n.incomeTaxEur",
      "type": "money"
    },
    {
      "id": "zvwBaseEur",
      "ref": "$n.zvwBaseEur",
      "type": "money"
    },
    {
      "id": "zvwEur",
      "ref": "$n.zvwEur",
      "type": "money"
    },
    {
      "id": "totalTaxEur",
      "ref": "$n.totalTaxEur",
      "type": "money"
    },
    {
      "id": "netIncomeEur",
      "ref": "$n.netIncomeEur",
      "type": "money"
    },
    {
      "id": "monthlyNetEur",
      "ref": "$n.monthlyNetEur",
      "type": "money"
    },
    {
      "id": "effectiveRateBps",
      "ref": "$n.effectiveRateBps",
      "type": "decimal",
      "scale": 2,
      "unit": "%"
    },
    {
      "id": "korHeadroomEur",
      "ref": "$n.korHeadroomEur",
      "type": "money"
    },
    {
      "id": "korPctBps",
      "ref": "$n.korPctBps",
      "type": "decimal",
      "scale": 2,
      "unit": "%"
    },
    {
      "id": "korStatus",
      "ref": "$n.korStatus",
      "type": "string"
    },
    {
      "id": "bracketSlices",
      "ref": "$n.box1Gross.breakdown",
      "type": "breakdown"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "kpi",
        "refs": [
          "netIncomeEur",
          "monthlyNetEur",
          "effectiveRateBps",
          "korHeadroomEur"
        ]
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "chart"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "NL-ZZP-LS-CASE1-60K-EST",
      "NL-ZZP-LS-CASE2-60K-START",
      "NL-ZZP-LS-CASE3-40K-1000H",
      "NL-ZZP-LS-CASE4-50K-1225H",
      "NL-ZZP-LS-CASE5-100K-1600H",
      "NL-ZZP-DEFAULT-2026-48K-6K",
      "NL-ZZP-DEFAULT-2025-48K-6K",
      "NL-ZZP-LOSS-48K-50K",
      "NL-ZZP-BREAK-EVEN-48K-48K",
      "NL-ZZP-LOW-10K-2K-START",
      "NL-ZZP-HIGH-2025-150K-10K",
      "NL-ZZP-HIGH-2026-150K-10K",
      "NL-ZZP-KOR-16999-99",
      "NL-ZZP-KOR-17000",
      "NL-ZZP-KOR-20000",
      "NL-ZZP-KOR-20001",
      "NL-ZZP-HOURS-1224",
      "NL-ZZP-HOURS-1226",
      "NL-ZZP-TINY-PROFIT-3323",
      "NL-ZZP-AK-ZERO-2026",
      "NL-ZZP-MAX-300K"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
