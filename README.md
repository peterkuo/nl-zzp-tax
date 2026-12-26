# NL ZZP Tax & KOR Check (`nl-zzp-tax`)

**Live App**: https://peterkuo.github.io/nl-zzp-tax/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable tax and VAT exemption checker for self-employed freelancers (**ZZP**) in the Netherlands (`NL` region only). Estimates Box 1 income tax, Zvw healthcare contribution, net keep-home income across **2025 and 2026**, and checks the **€20,000 KOR** (*Kleineondernemersregeling*) VAT exemption threshold.

> **Disclaimer**: For local estimation reference only — not official tax, VAT, financial, or legal advice. Models official 2025–2026 Dutch Belastingdienst constants for entrepreneurs under AOW retirement age. Confirm final filings with Mijn Belastingdienst or a qualified boekhouder.

## Features

- **Zelfstandigenaftrek Phase-Down (2025 vs. 2026)**: Switch between `2026` (**€1,200**) and `2025` (**€2,470**) with live net-difference comparison and the 1,225-hour *urencriterium* toggle.
- **Startersaftrek & MKB-winstvrijstelling**: Toggle **Startersaftrek (€2,123)** for the first 5 years (when 1,225h is met), with **MKB-winstvrijstelling (12.7%)** applied automatically to all ZZP profits and Box 1 *aftrekbeperking* above Schijf 2.
- **Box 1 + Tax Credits + Zvw**: Calculates 2025/2026 Box 1 progressive brackets, *Algemene Heffingskorting* (on taxable profit), *Arbeidskorting* (on gross profit before entrepreneur deductions), and *bijdrage Zvw* (**5.26%** max €75,864 in 2025; **4.85%** max €79,409 in 2026).
- **€20,000 KOR VAT Exemption Meter**: Tracks annual turnover (ex. BTW) against the €20,000 KOR threshold with headroom/overage feedback and B2C vs. B2B guidance.
- **Interactive Curve & Step-by-Step Breakdown**: Inline SVG net keep-home curve (€0–€120k profit), expandable Belastingdienst calculation waterfall, one-tap copy summary, and undoable reset.
- **100% Local & Offline**: All inputs stay in browser `localStorage` on your device. Zero runtime CDN dependencies.
- **Languages**: Supports Dutch (`nl`) and English (`en`) UI per `(A)`-class region-specific Beta rules (`NL`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/nl-zzp-tax/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
