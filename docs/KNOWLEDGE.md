# nl-zzp-tax 專案知識庫

> 最後壓縮日期：2026-12-27（Phase 2 初建）
> 本檔為 `nl-zzp-tax` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 為荷蘭 ZZP 自僱接案者提供零上傳、離線可用的年度實拿淨利與 €20,000 KOR 免稅額快速檢查工具，一眼看清 Zelfstandigenaftrek 逐年調降（2025 €2,470 → 2026 €1,200）、MKB-winstvrijstelling（12.7%）、Zvw 與 Box 1 稅負。

### 🏛️ 不可動憲法原則
- 屬 `(A)` 類硬地區限定 App（`data-region="NL"`），主頁與「？」彈窗須清楚標明適用荷蘭（Netherlands / `NL`）與「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 首頁維持 `v001 · Beta` 低調純文字署名，零強制導覽、零 CDN、零上傳。
- 雙導流：`#share` 依 R053 置於「？」彈窗頂端，`#moreApps` 與 `#feedback` 僅置於「？」彈窗底部。

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- **2026-12-27｜Arbeidskorting 與 AHK 稅基差異**：荷蘭 Belastingdienst 規定 *Arbeidskorting* 是以「扣除 ondernemersaftrek 與 MKB-winstvrijstelling **之前**的營業利潤」計算，而 *Algemene heffingskorting* 則以「扣除**之後**的課稅所得（verzamelinkomen）」計算；高所得超過 Schijf 2（2026 €78,426 / 2025 €76,817）時，自僱扣除額與 MKB 免稅的節稅率會被 `aftrekbeperking` 鎖在第二級距上限（37.56% / 37.48%）。
- **2026-12-27｜Beta 期雙語與轉正條件**：目前為 `v001 · Beta` 階段，產品內文提供 `nl` 與 `en`（其餘語系自動回退 `en`），`tools/directory-names.json` 已先備齊全 18 語系；未來轉正式版時須補齊全 18 語系 UI 並通過 5 角色黑盒假人驗貨（Persona QA）。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- 2026-12-27｜將營業額（ex. BTW）與營業成本（ex. BTW）分開輸入：讓同一個數字同時驅動「€20,000 KOR 營業額門檻檢查」與「Box 1 / Zvw 利潤稅負計算」，避免使用者重複輸入兩套金額。

### 🚫 故意不做／已否決方案（Anti-Patterns）
- 2026-12-27｜不納入房屋貸款（eigenwoningforfait）、Box 2/3 或退休 AOW 雙軌計算：避免主頁塞滿低頻開關，維持 80/20 首屏 1 秒可用。

## 📥 第四層：近期討論收件區（待壓縮）

- **2027-01-01｜`v003` A 軌 `calculator-kit` 同位取代與逐項 `r2` 進位決策**：換代至 `calculator-kit` `1.1.0` 後，所有稅額與扣除行改採 BigInt 分（cent）逐項 `HALF_UP`（`r2`，對齊 `docs/LAW-SPEC.md`），保證瀑布明細加減完全守恆；對拍 1,500 組時舊版未四捨五入浮點合計與新版最大僅差 €0.02（`rnd-831`、`rnd-1064`，4 行半cent 累積所致，整數歐元顯示相同）。
- **2027-01-01｜曲線快取與 `LAW_META.reviewDue`**：`calc.js` 對 `buildProfitCurve` 依 `(year, hoursMet, starter)` 做 6 組快取，將 `evaluateZzpTax` 平均耗時自 `43.98ms` 降至 `9.02ms`；並於 `calc.js` 匯出 `LAW_META`（`reviewDue: '2027-01-01'`、`Europe/Amsterdam`）搭配 `#reviewNotice` 非阻擋黃條（過期後仍開放試算），清零 `stability-lint --strict` 警告。
