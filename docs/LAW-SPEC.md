# LAW-SPEC: Netherlands 2026 ZZP Tax Deductions (Zelfstandigenaftrek €1,200, Startersaftrek €2,123 & 12.7% MKB) (`nl-zzp-tax`)

## 1. Metadata & Effective Window
- **App Slug**: `nl-zzp-tax`
- **Jurisdiction**: Netherlands (NL — Belastingdienst)
- **Statute / Scheme**: Wet IB 2001 (2026 Ondernemersaftrek — Zelfstandigenaftrek €1,200 [1,225-Hour Criterion], Startersaftrek €2,123, & MKB-Winstvrijstelling 12.7% After Ondernemersaftrek)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-01`
- **Currency & Rounding**: EUR (€); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Belastingdienst (Netherlands Tax Administration) | Zelfstandigenaftrek 2026 (€1.200 bij urencriterium >= 1.225 uur) & Startersaftrek (€2.123) | https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/zakelijk/winst/inkomstenbelasting/inkomstenbelasting_voor_ondernemers/ondernemersaftrek/zelfstandigenaftrek |
| S2 | Belastingdienst (Netherlands Tax Administration) | MKB-winstvrijstelling 2026 (12,7% over winst na ondernemersaftrek; geen urencriterium) | https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/zakelijk/winst/inkomstenbelasting/inkomstenbelasting_voor_ondernemers/mkb_winstvrijstelling |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `grossProfitEur` | number | `>= 0` | `60000` | Annual net business profit (*winst uit onderneming*) before entrepreneurial deductions. |
| `hoursWorked` | integer | `>= 0` | `1400` | Hours worked in business (`>= 1,225` required for *zelfstandigenaftrek* and *startersaftrek*). |
| `isStarter` | boolean | `true` \| `false` | `false` | Eligible for *startersaftrek* (`+€2,123`; max 3× in first 5 years; requires `hoursWorked >= 1225`). |

### 3.2 Core Statutory Constants (2026, Under AOW Age, S1, S2)
1. **Zelfstandigenaftrek (2026)**: **`€1,200`** (reduced from €2,470 in 2025; requires `>= 1,225` hours; capped at profit).
2. **Startersaftrek (2026)**: **`€2,123`** (on top of *zelfstandigenaftrek*; requires `>= 1,225` hours).
3. **MKB-Winstvrijstelling (2026)**: **`12.7%`** (`0.127`) of profit **after** deducting *ondernemersaftrek* (no 1,225-hour requirement).

### 3.3 Exact Calculation Algorithm
```text
meetsHours = (hoursWorked >= 1225)
za = meetsHours ? min(grossProfitEur, 1200) : 0
sa = (meetsHours and isStarter) ? min(max(0, grossProfitEur - za), 2123) : 0
ondernemersaftrek = za + sa
profitAfterOa = max(0, grossProfitEur - ondernemersaftrek)
mkbExemptionEur = round2(profitAfterOa * 0.127)
taxableProfitBox1Eur = round2(profitAfterOa - mkbExemptionEur)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Established ZZP €60,000 profit, 1,400 hrs -> ZA €1,200, profit after OA €58,800, MKB 12.7% = €7,467.60, taxable €51,332.40)**: `grossProfitEur=60000, hoursWorked=1400, isStarter=false, ondernemersaftrek=1200, mkbExemptionEur=7467.6, taxableProfitBox1Eur=51332.4` (S1, S2).
2. **Case 2 (Starter ZZP €60,000 profit, 1,400 hrs -> OA €1,200 + €2,123 = €3,323, profit after OA €56,677, MKB €7,197.98, taxable €49,479.02)**: `grossProfitEur=60000, hoursWorked=1400, isStarter=true, ondernemersaftrek=3323, mkbExemptionEur=7197.98, taxableProfitBox1Eur=49479.02` (S1, S2).
3. **Case 3 (Part-time ZZP €40,000 profit, 1,000 hrs < 1,225 -> OA €0, MKB still 12.7% = €5,080.00, taxable €34,920.00)**: `grossProfitEur=40000, hoursWorked=1000, isStarter=true, ondernemersaftrek=0, mkbExemptionEur=5080, taxableProfitBox1Eur=34920` (S1, S2).
4. **Case 4 (Exactly 1,225 hours boundary, €50,000 profit -> qualifies for ZA €1,200, MKB €6,197.60, taxable €42,602.40)**: `grossProfitEur=50000, hoursWorked=1225, isStarter=false, ondernemersaftrek=1200, mkbExemptionEur=6197.6, taxableProfitBox1Eur=42602.4` (S1).
5. **Case 5 (High profit €100,000 established ZZP -> OA €1,200, profit after OA €98,800, MKB €12,547.60, taxable €86,252.40)**: `grossProfitEur=100000, hoursWorked=1600, isStarter=false, ondernemersaftrek=1200, mkbExemptionEur=12547.6, taxableProfitBox1Eur=86252.4` (S1, S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Netherlands 2026 ZZP deductions (Zelfstandigenaftrek €1,200, Startersaftrek €2,123 at >=1,225 hrs, MKB-winstvrijstelling 12.7%) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T3-B11 NL-NO | `verified-enacted-in-force` | MATCH (LOW): calc.js TAX_YEARS[2026] (€1,200 ZA, €2,123 SA, 12.7% MKB) matches all 5 spot checks. | S1, S2 |
