# Owoda — Solana dApp Store Publishing Pack

Owoda is structured to submit directly to the **Solana dApp Store** (`https://publish.solanamobile.com`) via EAS-managed APK signing and `@solana-mobile/dapp-store-cli` (`v1.0.1+`).

## Store Listing Metadata

- **App Name:** Owoda
- **Android Package ID:** `com.owoda.app` (defined in `mobile/app.json` → `expo.android.package`)
- **Current Version:** `1.1.1` (`android.versionCode: 4`)
- **Category:** Finance / Payments
- **Short Description (≤80 chars):**
  > Your crypto, spending, savings & voice-confirmed POS — priced in Naira.
- **Long Description:**
  > Owoda is a native Android self-custody spending, savings, and merchant POS app built for Nigeria, powered by live CoinGecko data and Solana Mobile Wallet Adapter.
  >
  > - **Naira-First Balances & Privacy:** Track your Solana portfolio, profit/loss, and US Stocks & Gold in ₦ Naira, with 1-tap balance masking in public.
  > - **Owoda Save (SafeLock & Target Save):** Lock SOL in non-custodial timed vaults or save toward Naira goals with weekly reminders and live FX tracking.
  > - **Check Before You Buy:** Scan or paste any token address for a plain-English CoinGecko safety check, top 10 holders, liquidity depth, and live buy/sell tape.
  > - **Send & Split ₦:** Transfer to `.skr` names or saved contacts, or split group bills between 2–12 friends with one WhatsApp link.
  > - **Merchant POS, SoundBox & Analytics:** Enter Naira totals on a built-in counter keypad, hear spoken payment confirmations out loud on settlement, track 7-day sales & token mix, and export CSV statements. Free P2P & Save; 0.25% POS fee (capped ₦500), and **0% POS fee for Verified Seeker Genesis Token merchants**.
  > - **Built for Real Networks:** Instant MMKV offline rate caching, 1-tap Receive QR & address copy with incoming SOL notifications, and first-open quick tips.
- **Release Notes (`--whats-new`):**
  > Initial Owoda v1.1 release featuring Naira-first portfolio tracking, offline rate cache, incoming SOL alerts, Owoda Save (SafeLock & Target Save), Owoda SoundBox spoken POS confirmations, 7-day Merchant Sales Analytics, Naira FX Shield, Split Bill, Saved Beneficiaries, Balance Privacy, Token Safety Guard, and Verified Seeker 0% POS fees.
- **Privacy Policy URL:** `https://useowoda.vercel.app/privacy` (source: `web/src/app/privacy/page.tsx`)
- **Support / Website URL:** `https://useowoda.vercel.app`

## Visual Assets Ready in `dapp-store/assets/`

| Asset | Path | Spec |
| :--- | :--- | :--- |
| App Icon | `dapp-store/assets/icon-512x512.png` | 512×512 PNG |
| Feature Banner | `dapp-store/assets/banner-1200x600.png` | 1200×600 PNG |
| Vertical Phone Screenshots (×4) | `dapp-store/assets/screenshot-1..4.png` | 1080×2264 PNG (real Android captures ready for portal upload) |

## Build & Publish Commands (Using `@solana-mobile/dapp-store-cli`)

### 1. Build a Signed Standalone Release APK via EAS

`mobile/eas.json` includes the dedicated `dapp-store` APK profile (`"buildType": "apk"` — never `.aab`):

```bash
cd mobile
npx eas-cli build --platform android --profile dapp-store
```

### 2. Verify APK Signature Before Publishing

Download the APK from EAS and verify it is signed with your dedicated dApp Store keystore (never `CN=Android Debug`):

```bash
"$ANDROID_HOME"/build-tools/<version>/apksigner verify --print-certs ./owoda-v1.1.1.apk
```

### 3. One-Time Publisher Setup (Run Locally — Never Commit Keys)

```bash
# Generate a dedicated publisher keypair outside the repo:
solana-keygen new --silent --outfile ~/.config/solana/owoda-publisher.json
```

1. Register at [publish.solanamobile.com](https://publish.solanamobile.com) with that publisher wallet, mint the App NFT, and create a Portal API Key (**Dashboard → Settings → API keys**).
2. Confirm `com.owoda.app` matches your listing package ID.

### 4. Publish Release via CLI

```bash
export DAPP_STORE_API_KEY="<your-portal-api-key>"

npx @solana-mobile/dapp-store-cli@latest \
  --apk-file ./owoda-v1.1.1.apk \
  --keypair ~/.config/solana/owoda-publisher.json \
  --whats-new "Initial Owoda v1.1 release with Owoda Save, SoundBox POS, FX Shield, and Seeker SGT 0% fees."
```
