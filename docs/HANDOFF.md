# nl-zzp-tax 接手紀錄

## 目標與使用情境
- **產品名稱**：荷蘭 ZZP 自僱稅務與 KOR（NL ZZP Tax & KOR Check）
- **Slug / 目標 Repo**：`nl-zzp-tax` / `peterkuo/nl-zzp-tax`（Public，主分支 `main`）
- **目標正式網址**：`https://peterkuo.github.io/nl-zzp-tax/`（Pages 來源：`main` `/` 根目錄）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`NL`**（Netherlands，公開清單 `webApps` 投遞標記 `data-region="NL"`）。
- **語系政策**：Beta 期產品內文 UI 提供荷蘭文（`nl`）與英文（`en`），其餘首選語系自動回退至 `en`；`tools/directory-names.json` 已填齊全部 18 語系簡短在地名稱並標明荷蘭（NL）。轉正式版前再補齊全 18 語系 UI 與 5 角色黑盒假人驗貨（Persona QA）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首低調顯示 `v001 · Beta by TaiOne`）。

## 檔案分工、資料保存、版本與快取機制
- `calc.js`：純前端荷蘭 ZZP 稅務與 KOR 試算引擎（支援 Browser 與 Node.js `node:test`）。
- `app.js`、`index.html`、`style.css`：80/20 單頁響應式介面（年淨利 Hero + 比例條 + €20k KOR 進度條、2026/2025 切換、營業額/成本步進與滑桿、1,225h/Starter 切換、SVG 淨利曲線與 Belastingdienst 步驟明細、複製摘要與 Undo 重置）。
- `locales.js`：荷蘭文 (`nl`) 與英文 (`en`) 完整字典與語系回退邏輯。
- `sw.js`、`site.js`、`download.js`、`versions.js`、`version.js`：雙快取隔離、GoatCounter 隱私計數（`/nl-zzp-tax/`）、`Ctrl+S`/`⌘S` 離線單檔下載、歷史版本查詢。
- 雙導流按鈕：`#share` 依 R053 置於「？」說明彈窗頂端；`#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）僅置於「？」彈窗底部，主頁完全不放外部導流連結。
- 資料保存：僅存本機 `localStorage`（`nl-zzp-tax.language` 與 `nl-zzp-tax.state.v1`），零上傳、零外部 CDN。

## 單檔離線版產生與驗收、授權和素材來源
- 執行 `node tools/icons.mjs` 產生 `icons/app-{180,192,512}.png`；執行 `node tools/prepare-preview.mjs` 確認 `v001` 並產出零 CDN 單檔 `offline.html`。
- `offline.html` 保留 `#moreApps` 與 `#feedback` 精確白名單連結並附完整 MIT `LICENSE`，排除統計、Service Worker 與安裝區塊。
- 圖示由 `tools/icons.mjs` 原創繪製，授權採 MIT License。

## 本機預覽、測試、建置及發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs nl-zzp-tax --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs nl-zzp-tax
```

## GitHub 儲存庫、Pages 與公開目錄狀態（待 GH 發布員接手）
- **目前狀態**：已完成本機獨立 Git 初始化（`main` 分支）與 `v001` 提交，**尚未建立 GitHub 遠端 Repo 與推送**（依產線 GH 單線解耦規範，嚴禁個別對話搶跑 `gh repo create`）。
- **待辦交接**：**待 GH 發布員統一建倉（`peterkuo/nl-zzp-tax` Public）、推送 `main`、啟用 GitHub Pages（`main` `/`）、驗收正式站並投遞 `directory-queue`（標註 `data-region="NL"` 與 `Beta` 標籤）**。
- **Local 測試清單**：已透過 `catalog.mjs --add nl-zzp-tax "NL ZZP Tax & KOR Check"` 登記至 `webapp-kit/catalog.local`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-{180,192,512}.png`）
- `node tools/prepare-preview.mjs`：PASS（`Preview v001`，同步產出 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` 2025/2026 Zelfstandigenaftrek 遞減、Startersaftrek、MKB 12.7%、Zvw 上限、KOR €20k 邊界、`(A)` 類 `nl`+`en` 語系回退、18 語 `directory-names.json`、雙導流白名單、`offline.html` 與 `sw.js` 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs nl-zzp-tax --strict`：PASS（0 error(s), 0 warn(s)）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs nl-zzp-tax`（於 `concurrency-gate.mjs` 槽位保護下執行）：PASS（5/5 gates）
- 無頭 Edge 深度互動與 Hit-Test（`1280x800` 與 `390x844`、`en`/`nl`、`file://offline.html`、2026/2025 切換、KOR €16k/€18k 狀態切換、Reset+Undo、`?` 彈窗與 `#moreApps`/`#share` 位置驗證）：ALL PASS（0 溢位、0 遮擋、手機按鈕全數 ≥ 44×44px）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 官方常數依據（荷蘭 Belastingdienst 2025–2026，未達 AOW 退休年齡）：
  - Zelfstandigenaftrek：2025 年 €2,470 → 2026 年 €1,200（須滿足 1,225 小時 urencriterium）。
  - Startersaftrek：2025 & 2026 皆 €2,123（創業前 5 年最多 3 次，須符合自僱條件）。
  - MKB-winstvrijstelling：12.70%（適用於所有 IB-ondernemer 扣除 ondernemersaftrek 後之利潤）。
  - Box 1 稅率與 aftrekbeperking：2025（35.82% / 37.48% / 49.50%，扣除額上限 37.48%）；2026（35.75% / 37.56% / 49.50%，扣除額上限 37.56%）。
  - Algemene heffingskorting 與 Arbeidskorting：依 Belastingdienst 2025 / 2026 官方階梯表計算（AHK 依課稅所得、Arbeidskorting 依扣除前營業利潤）。
  - Bijdrage Zvw：2025 年 5.26%（上限 €75,864）；2026 年 4.85%（上限 €79,409）。
  - KOR（Kleineondernemersregeling）：年營業額（不含 BTW）€20,000 免徵門檻。

## 已知限制與下一步
- 本試算假設單一 ZZP 業務所得、無其他 Box 1 薪資、無房屋貸款利息扣抵（eigenwoningforfait）且未達 AOW 年齡。
- 下一步：由 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`；日後轉正式版前再補齊全 18 語系 UI 與 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T21:46:32.039Z
- **GitHub 儲存庫**：https://github.com/peterkuo/nl-zzp-tax（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/nl-zzp-tax/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs nl-zzp-tax --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。

## v003 本機候選

phase6 NL-ZZP-TAX-P1-002 revenue 與 revenueRange 以合法欄位值對齊，維持原步距 500，原例 300000 往左一步及反向、上下界與恢復。 未改公式。未提交、發布或獨立驗收。

## v003 本機候選

phase6 wave3 NL-ZZP-TAX-P1-001 虧損顯示為零利潤 local_candidate。Chrome 與離線版原例、邊界及恢復紀錄見 _codex-review/lifecycle-20261229/phase6/wave3/T4/nl-zzp-tax.json。未提交、發布或獨立驗收。

## 本機交接

phase9 T4 v003 本機靜態增量。0 錯誤、9 警告 → 0 錯誤、2 警告。LAW_META、複核期限缺完整適用起訖、原始複核日及官方依據，兩項保留待查。 Chrome 桌機與手機尺寸、網頁與離線證據見 _codex-review/lifecycle-20261229/phase9/T4/nl-zzp-tax.json。未提交、發布或獨立驗收。

## A 軌 `calculator-kit` 同位取代紀錄（`v003`）

- **執行日期**：2027-01-01（`batch-17-nl-zzp-tax`）
- **R0 法規雙核閘門**：`node tools/check-law-spec.mjs nl-zzp-tax --require-r0-verified` → PASS（`R0-VERIFIED`，2 筆官方依據、5 筆獨立抽查、2 筆核定紀錄）。
- **版本狀態**：`v003`（承接工作樹未提交之 `NL-ZZP-TAX-P1-001` 帶號虧損修正、`NL-ZZP-TAX-P1-002` `syncAmountRange` 300k 滑桿往返修正、`data-region="NL"` 與 `#language` 移入「？」彈窗，並補齊 `LAW_META` + `reviewDue` 黃條與 `calculator-kit` 換代）。
- **核心架構**：
  - 單一真相源：`tools/calculator-kit/descriptor.json`（含 `nl-zzp-2025` / `nl-zzp-2026` 雙半開區間 `ruleSets`、`EUR` `moneyDigits: 2` `HALF_UP`、`Box 1` + `aftrekbeperking` + `AHK` + `Arbeidskorting` + `Zvw` + `KOR €20k` + `NL-ZZP-TAX-P1-001` 帶號虧損處理）。
  - 獨立驗算庫：`tools/oracles/index.json`（21 筆官方／手算／邊界／歷史回歸案例＋R230 `amount` / `fields` / `boundaries` 測具）。
  - 編譯產出（16 檔）：`calc-kit.js`、`calc-descriptor.js`、`tools/calculator-kit/calculator-kit.lock.json`、`tools/calculator-kit/calc-kit.css`、`tools/calculator-kit/runtime/*.mjs`、`tools/batch-profile.json`、`tools/batch-probes.mjs`（零 `webapp-kit` 引用，符合 R236）。
  - 薄轉接層：`calc.js`（由 `CalculatorKit` + `CalculatorDescriptor` 驅動，保留原匯出介面 `TAX_YEARS` / `KOR_LIMIT` / `CURVE_MAX_PROFIT` / `normalizeConfig` / `evaluateProfit` / `evaluateZzpTax`，新增 `LAW_META` / `getLawReviewNotice` 與 6 組曲線快取；`TAX_YEARS` 由描述檔參數導出無重複表）。
  - 儲存與離線：`nl-zzp-tax.state.v1` 與 `nl-zzp-tax.language` 原鍵無損續用；`sw.js`、`index.html`、`offline.html` 已納入 `./calc-kit.js` 與 `./calc-descriptor.js`；保留既有 `manifest.webmanifest` `scope` / `start_url: "./"`。
- **Parity Matrix（零功能閹割）**：
  - `preserved`：2026/2025 年度切換、營業額/成本分離與步進滑桿（含 `syncAmountRange` 300k 往返）、1,225h/Starter 切換、KOR €20k 門檻條、SVG 淨利曲線與年差說明、Belastingdienst 步驟明細、複製摘要與 Undo 重置、`nl`/`en` 雙語、`R110`/`R053`/`R105`/`R154`、`nl-zzp-tax.state.v1` 讀寫與重整續用。
  - `improved`：全公式改採 BigInt 分（cent）逐項 `HALF_UP`（`r2`）消除 IEEE-754 浮點誤差並保證瀑布明細守恆；新增 `LAW_META` 與 `reviewDue`（`2027-01-01`、`Europe/Amsterdam`）非阻擋提醒黃條（消除 `stability-lint` 2 警告）；曲線快取將 `evaluateZzpTax` 平均耗時由 `43.98ms` 降至 `9.02ms`（熱快取 `<1ms`）；引擎直接支援精確 `hoursWorked >= 1225` 邊界。
  - `blocked`：無（`webapp-kit/tools/regional-inventory.json` 依規範禁改共用庫，待總控同步更新 `engine` 狀態）。
- **驗收結果（全綠）**：
  - 三方對拍（舊工作樹 × `calculator-kit` × 獨立 BigInt Oracle，1,500 組）：Oracle 驗證 **1,500/1,500**、`regressions: 0`、`bothWrong: 0`、守恆不變式 **1,500/1,500（0 失敗）**；舊浮點未四捨五入版 vs 逐項 `r2` 版有 1,309/1,500 完全一致、1,498/1,500 差 ≤1¢、最大差 2¢（`rnd-831` / `rnd-1064`，係 4 行各差 ≤0.5¢ 累積，整數歐元顯示完全相同）。
  - 變形測試：**50/50 PASS**；故意破壞（Mutation）測試：**14/14 攔截**；雙向儲存遷移與回退演練（`v1`→`v2`→修改→回退 `v1`→修改→再升 `v2`＋損壞/未來版號保留）：**PASS**。
  - `node --test tools/verify.mjs`：**19/19 PASS**。
  - `node tools/verify-calc-app.mjs nl-zzp-tax --require-law-spec --smoke`：**PASS**（21 Oracle、6 R230 測項、`stability-lint --strict` **0 error / 0 warn / 1 info**、`stability-smoke` **8/8 gates**）。
  - Chrome CDP 實機雙端互動與截圖自評（評審團 2.1）：**93 / 100（0 P0 / 0 P1）**；桌機 `1280×800` 與手機 `390×844` 頁首均 **`44px`**、零溢位、手機零小於 `44×44px` 按鈕、`NL-ZZP-TAX-P1-001` 虧損（`−€2,000`/`€0`/`€8,000`）與 `NL-ZZP-TAX-P1-002`（`300000→299500→300000`）實測通過、`reviewDue` 模擬過期黃條與 `file://offline.html`（`€35,893`）均 0 錯誤通過。
