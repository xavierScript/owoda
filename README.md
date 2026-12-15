![Owoda — Your Crypto. Your Spending. Your Naira.](dapp-store/assets/banner-1200x600.png)

# Owoda

Owoda is a native Android Solana app for personal spending, savings, market checks and merchant payments in Nigeria, using naira as the everyday reference point. It is powered by CoinGecko's Analyst API and Solana Mobile Wallet Adapter.

- **Track:** Long Tail — Seeker Mobile Apps with CoinGecko Data
- **Built:** December 1–15, 2026 (scaffolded from `npx solana-mobile@latest create --template expo-kit-wallet`)
- **Android APK (v1.1.1):** [owoda-v1.1.1.apk](https://github.com/xavierScript/owoda/releases/download/v1.1.1/owoda-v1.1.1.apk) ([latest release](https://github.com/xavierScript/owoda/releases/latest))
- **Demo Video (2:13):** [Watch on YouTube](https://youtu.be/cbUShI06ZA0)
- **Website:** [useowoda.vercel.app](https://useowoda.vercel.app)
- **Build Notes (X Article):** [Nobody Buys Bread in Dollars](https://x.com/xavierScript/status/2132919111495880931)
- **Devnet Program (`owoda_safelock`):** [`9b9JDAhacTsWhrXCJJoQN2dt3FfbjWtXB4qr868iktCn`](https://explorer.solana.com/address/9b9JDAhacTsWhrXCJJoQN2dt3FfbjWtXB4qr868iktCn?cluster=devnet)

---

## Testing the App

Owoda runs on **Solana Devnet** with live CoinGecko naira market data.

1. **Install the APK:** Download `owoda-v1.1.1.apk` above on an Android phone or emulator alongside Phantom (Devnet enabled) or [Solana Mobile Fake Wallet](https://github.com/solana-mobile/mobile-wallet-adapter/releases). If you need Devnet SOL for signing, you can grab 1 SOL at [faucet.solana.com](https://faucet.solana.com).
2. **Start with or without a wallet:** Open Owoda and tap **Connect Wallet & Start**, or choose **Try Live Demo First** to explore live CoinGecko naira balances, profit, FX Shield and Token Safety Guard without connecting a wallet.
3. **Try Owoda Save (`owoda_safelock`):** Open **Owoda Save** from Home to create a 1-minute Devnet SafeLock vault. Tapping **Locked On-Chain** before maturity triggers Solana's `Clock` check (`VaultStillLocked`); after 60 seconds, **Withdraw Full SOL** closes the PDA and returns the SOL and rent. You can also create a flexible **Target Save** plan.
4. **Try Merchant POS and SoundBox:** Switch the top toggle from **Personal** to **Business**, enter `₦5,000` on the built-in keypad and generate a QR invoice. You can scan it from a second phone or tap **Open Checkout** to test on a single device. Review the CoinGecko safety summary and the `0.25%` fee split, approve in your wallet, and wait for the verified receipt, SoundBox announcement and updated 7-day sales chart.

---

## Screenshots

| Personal Home (₦ + Owoda Save) | Business POS & 7-Day Analytics | Verified 2-Phone POS Receipt | Naira FX Shield & Tokenized Assets |
| :---: | :---: | :---: | :---: |
| <img src="dapp-store/assets/screenshot-1.png" width="210" alt="Owoda Personal Home in Naira with Owoda Save" /> | <img src="dapp-store/assets/screenshot-2.png" width="210" alt="Owoda Business Mode 7-Day Naira Sales Analytics" /> | <img src="dapp-store/assets/screenshot-3.png" width="210" alt="Owoda Verified Solana Pay POS Receipt and Push Notification" /> | <img src="dapp-store/assets/screenshot-4.png" width="210" alt="Owoda Naira FX Shield and Tokenized Stocks and Gold" /> |

---

## Verified On-Chain Transactions (Solana Devnet)

These are real Solana Devnet transactions recorded while testing Owoda (not Mainnet):

| Flow | Details | Solana Explorer (Devnet) |
| :--- | :--- | :--- |
| **2-Phone POS Checkout (Demo Video & Screenshot #3)** | `₦7,000` (`0.090388 SOL`), atomic merchant + `0.25%` fee split, memo `owoda:cmxnqmdbq000jez3fpdpuohto` | [`TUEjEgWV...kMAtZSvr`](https://explorer.solana.com/tx/TUEjEgWVycyks45hkF8M5wFF8BhJz9ksoUgXAQPNmwaRHP8KdrjWoSc2KSpM7NDzqvqL23dq8aUSziXkMAtZSvr?cluster=devnet) |
| **Merchant POS Settlement (`₦5,000`)** | `0.063163 SOL`, memo `owoda:cmxlsex3x0004ez3fx92h6n2j` | [`4FT2Ckja...p2Gg4hLL`](https://explorer.solana.com/tx/4FT2CkjaEkob8DTPmA6XJUNs2HKjbRi5C53qNdDLdNonQeduWmM6RaVjv2piGxGtQNZLcWCV7v5qBZX2p2Gg4hLL?cluster=devnet) |
| **Owoda Save — `CreateLock`** | Non-custodial time-locked SOL PDA vault created via `owoda_safelock` | [`458HCYec...ZpLijhMc`](https://explorer.solana.com/tx/458HCYec4NZo2ALuSU48RgsCbYuBPfKUt16BZuZqWKiceV83DPVcJkmEFwGoGy1Quk1tg2LFp9LhUt8fZpLijhMc?cluster=devnet) |
| **Owoda Save — `WithdrawLock`** | Post-maturity withdrawal reclaiming full SOL and PDA rent | [`2X5YtfoX...YJFG1JKd`](https://explorer.solana.com/tx/2X5YtfoXk9yJnMDrJvQsKdeKwubFXJM9ER2pV19xM5zh7h5uogLTcP7LSzFmQ5VvqbkvJ2soBVvnkjhmYJFG1JKd?cluster=devnet) |
| **Anchor Program (`owoda_safelock`)** | Deployed program and on-chain IDL (`EHKtKLwr...oSVeEUrM8`) | [`9b9JDAha...r868iktCn`](https://explorer.solana.com/address/9b9JDAhacTsWhrXCJJoQN2dt3FfbjWtXB4qr868iktCn?cluster=devnet) |

---

## Why Owoda Exists

Many freelancers, remote workers and small business owners in Nigeria hold SOL or USDC, yet still budget, save and price everyday goods in naira. Most crypto wallets assume you think in dollars, stay on stable internet and trust a confirmation screen as proof of payment.

Owoda puts both sides of everyday money in one app:

- **Personal mode:** Wallet balances and profit/loss in naira, one-tap balance privacy (`₦ •••••`), local MMKV caching for unreliable mobile data, Receive QR and address copy with incoming SOL alerts, **Owoda Save** (SafeLock timed vaults and Target Save goals), P2P transfers to `.skr` names or saved contacts, Split Bill (`1–12` people), Naira FX Shield, Token Safety Guard, tokenized US stocks and gold in naira, and Price Watch alerts.
- **Business mode:** A built-in naira POS keypad, expiring Solana Pay QR invoices, **Owoda SoundBox** spoken confirmations once settlement is verified on-chain (removing reliance on payment screenshots), 7-day sales analytics, receipt-time vs. live crypto holding value comparison, and CSV statement export.

---

## Fees and Seeker SGT

| Action | Fee | Custody |
| :--- | :--- | :--- |
| P2P Send ₦ & Split Bill | Free | Direct wallet-to-wallet |
| Owoda Save (SafeLock & Target Save) | Free | User's own PDA / wallet |
| Markets, Safety Guard & FX Shield | Free | Read-only CoinGecko data |
| Merchant POS Settlement | `0.25%` (capped at `₦500`) | Atomic 2-instruction Solana split |
| Verified Seeker (SGT) Merchants | `0%` POS fee | Server-side SIWS + Token-2022 SGT check |

---

## Early Testing and What Changed in v1.1.1

Before submission, we shared an early Android build with testers via a public feedback form ([forms.gle/ujbvGA45rC83uyuT8](https://forms.gle/ujbvGA45rC83uyuT8), also linked in-app under **Profile → Send Feedback**).

Four people responded: three installed and tested the APK on Android phones and one joined the Mainnet waitlist, with all four opting into Mainnet early access. Owoda Save was the standout feature (`75%`), while everyday Nigerian bill payments (`75%`), direct naira payouts (`50%`) and stock investing came up as the most wanted additions.

Real testing surfaced issues we would not have caught on an emulator, and led directly to `v1.1.1`:

1. **Simpler onboarding and working Demo Mode:** One tester wrote: *"I didn't really understand the app, I was just following the written instructions. There wasn't an answer to 'Why am I here?'"* We cut onboarding from four screens to two plain-language screens and fixed Demo Mode so exploring without a wallet opens a live portfolio instead of an empty `₦0` balance.
2. **Server-side Solana Pay settlement recovery:** During two-phone testing, mobile data briefly failed to resolve Devnet RPC right after Phantom returned to Owoda — leaving the merchant stuck on Pending even though the SOL had already landed on-chain. Our backend now checks Solana directly using each invoice's unique reference key, verifies the amount and fee split, marks the invoice paid and triggers SoundBox even if the buyer's connection drops.
3. **Naira fallback for missing transfer valuations:** Some records from CoinGecko's wallet transfers endpoint omitted `value_usd`, causing real transfers to display as `₦0`. The backend now falls back to live naira token rates when USD valuation is missing.
4. **Smoother mobile feel:** Fixed cross-RPC `minContextSlot` stalls with Phantom on Devnet, wired `useowoda.vercel.app` into MWA `AppIdentity`, and removed routine vibration from everyday navigation taps.

---

## How CoinGecko API Is Used

All CoinGecko requests go through our **Render backend proxy** (`api/src/services/coingecko.ts`) so no API key is ever bundled into the APK or committed to git. `"Data provided by CoinGecko"` attribution is shown across all 15 data views.

| Feature | CoinGecko Endpoints | Role in Owoda |
| :--- | :--- | :--- |
| **Naira Valuation** | `GET /simple/price?vs_currencies=ngn,usd`<br>`GET /onchain/simple/networks/solana/token_price/{addresses}` | Live NGN prices for SOL, USDC, SKR, USDT, BONK, JUP and USD-to-NGN conversion for Solana SPL tokens |
| **Wallet Balances & PnL** | `GET /onchain/wallets/{address}/balances?networks=solana`<br>`GET /onchain/wallets/{address}/pnl?networks=solana`<br>`GET /onchain/networks/solana/wallets/{address}/transfers` | Portfolio holdings, realized and unrealized PnL, and transfer history presented in naira |
| **Token Safety Guard** | `GET /onchain/networks/solana/tokens/{address}/info`<br>`GET /onchain/networks/solana/tokens/{address}/top_holders`<br>`GET /onchain/networks/solana/tokens/{address}/pools`<br>`GET /onchain/networks/solana/pools/{pool}/trades` | Combines verification flags, mint/freeze authorities, top-10 holder concentration, pool liquidity and recent DEX trades in ₦ into a plain-language summary before buying or accepting a token |
| **Naira FX Shield** | `GET /coins/{id}/market_chart?vs_currency=ngn&days=30\|90\|365` | Historical 30D / 90D / 1Y comparison of USDC, gold (`XAUT`) and SOL in naira with sparklines and historical disclaimers |
| **Tokenized Assets (RWA)** | `GET /rwas/markets`<br>`GET /rwas/{id}`<br>`GET /rwas/{id}/tickers` | Tokenized US stocks, gold and ETFs priced in naira alongside issuer metadata and trading venues |
| **Discovery & Charts** | `GET /coins/megafilter?asset_platform_id=solana`<br>`GET /onchain/networks/solana/trending_pools`<br>`GET /onchain/search/pools`<br>`GET /onchain/networks/solana/pools/{pool}/ohlcv/{timeframe}` | Trending Solana pools, search and `1h` / `24h` / `7d` naira OHLCV charts |
| **Owoda Save & Merchant Analytics** | `GET /simple/price?vs_currencies=ngn,usd` | Deposit-time vs. live naira value for savings goals and receipt-time vs. live holding value across 7-day shop sales |
| **Price Watch Alerts** | Background worker polling live prices and pool liquidity | Push notifications for naira price targets, 24h swings and liquidity drops |

---

## How Solana Mobile Is Used

- **Official Template:** Scaffolded with `npx solana-mobile@latest create mobile --template expo-kit-wallet` (`@solana/kit`, `@wallet-ui/react-native-kit` and Uniwind).
- **Mobile Wallet Adapter (MWA):** Wallet connection, Sign-in-with-Solana (`signIn`) and transaction signing (`signAndSendTransactionMessageWithSigners`), tested on Android with Phantom and Fake Wallet.
- **Anchor Program (`owoda_safelock`):** Modular Rust/Anchor 1.2.2 program (`programs/owoda_safelock/`) deployed to Devnet (`9b9JDAhacTsWhrXCJJoQN2dt3FfbjWtXB4qr868iktCn`). The mobile client builds `create_lock`, `deposit_lock` and `withdraw_lock` instructions using `@solana/kit`, with on-chain `Clock` enforcement (`VaultStillLocked`) and PDA close rent reclaim.
- **Solana Pay Checkout:** Merchant QR invoices encode `solana:` URIs with unique 32-byte `reference` keys and `owoda:<invoiceId>` memos. Checkout settles merchant net and the POS micro-fee atomically in one transaction with backend replay protection and reference-based settlement recovery.
- **Seeker Integrations:**
  - **Seeker Genesis Token (SGT):** Server-side SIWS + mainnet Token-2022 SGT verification (`@solana/wallet-standard-util` & `@solana-mobile/skr-genesis-token`) supporting the `0%` merchant POS fee waiver.
  - **`.skr` Domains:** Live mainnet forward and cached reverse resolution via `@solana-mobile/skr-domain`.
  - **`SKR` Token:** Tracked, charted and safety-checked natively (`SKRbvo6Gf7GondiT3BbTfuRDPqLWei4j2Qy2NPGZhW3`).
- **Phone-Native Hardware:** Camera QR scanner (`expo-camera`), SoundBox spoken alerts (`expo-speech`), clipboard copy & Receive QR (`expo-clipboard`, `react-native-qrcode-svg`), haptics (`expo-haptics`), push & local alerts (`expo-notifications`), MMKV offline cache (`react-native-mmkv`) and Android Share Sheet receipts & CSV export.
- **Solana dApp Store Pack:** Dedicated `dapp-store` APK build profile in [mobile/eas.json](mobile/eas.json), publishing notes in [dapp-store/README.md](dapp-store/README.md), icon, 1200×600 banner, four 1080p Android captures in `dapp-store/assets/`, and a live Privacy Policy at `https://useowoda.vercel.app/privacy`.

> **Hardware note:** I do not currently own a physical Solana Seeker device, so core flows were tested on standard Android phones with Phantom and Solana Mobile Fake Wallet. Live `SKR` pricing, mainnet `.skr` resolution and the server-side SIWS + Token-2022 SGT check run live on our Render backend; the positive SGT `0%` fee path is built to the official Solana Mobile SDK spec and ready to test on Seeker hardware.

---

## Repository Structure

```text
owoda/
├── api/                        # Fastify + Prisma (PostgreSQL) CoinGecko proxy, savings & payment verifier
├── mobile/                     # Native Android app (Expo + React Native + @solana/kit + MWA)
├── programs/owoda_safelock/    # Modular Anchor 1.2.2 time-locked SOL savings program + IDL
├── dapp-store/                 # Solana dApp Store submission pack (copy, CLI guide, icon, banner & screenshots)
├── web/                        # Next.js product site, dynamic /download route & Privacy Policy (Vercel)
└── render.yaml                 # Render Blueprint (API + PostgreSQL)
```

---

## Setup and Deployment

### 1. Deploy Backend on Render

1. Push the repository to GitHub.
2. In the [Render Dashboard](https://dashboard.render.com), choose **New → Blueprint** and select this repo (`render.yaml` sets up `owoda-api` and `owoda-db`).
3. Set `COINGECKO_API_KEY` in Render environment settings (never commit real keys).
4. Check `/health` on your deployed service.

### 2. Run Backend Locally

```bash
cd api
cp .env.example .env
# Add DATABASE_URL and COINGECKO_API_KEY to api/.env
npm install
npm run db:push
npm run dev
```

### 3. Build Android APK (via EAS)

```bash
cd mobile
cp .env.example .env
# Set EXPO_PUBLIC_API_URL in mobile/.env
npm install
npx eas-cli login
# Standalone APK:
npx eas-cli build --platform android --profile preview
# Signed APK for Solana dApp Store:
npx eas-cli build --platform android --profile dapp-store
```

---

## Roadmap to Mainnet

- **Current (`v1.1.1` Devnet Preview):** Live CoinGecko market, FX Shield, RWA, Safety Guard, Price Watch and merchant analytics data; Solana transactions and `owoda_safelock` run on Devnet.
- **Phase 1 — Mainnet & dApp Store without SafeLock (`v1.2`):** Ship all zero-custom-contract features first (Naira portfolio, Safety Guard, FX Shield, tokenized stocks & gold, P2P Send ₦, Split Bill, Target Save, SoundBox POS + analytics + CSV) while keeping SafeLock Devnet-only until audited.
- **Phase 2 — Audited SafeLock:** Independent security audit and fuzz testing for `owoda_safelock`, followed by an immutable Mainnet deployment (`--final`) with clear non-custodial disclosures and conservative initial limits.
- **Phase 3 — Everyday Utility in Nigeria:** Triton Yellowstone gRPC real-time indexing for faster SoundBox settlement, everyday Nigerian bills (airtime, mobile data, electricity, cable TV), licensed Naira off-ramps with tiered KYC, and Jupiter-routed any-token checkout.
