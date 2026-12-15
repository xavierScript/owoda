![Owoda — Your Crypto. Your Spending. Your Naira.](dapp-store/assets/banner-1200x600.png)

# Owoda — Your Crypto. Your Spending. Your Naira.

**Owoda** is the everyday native Android Solana spending, savings, and merchant POS app built for **Nigeria**, powered by **CoinGecko Analyst API** and **Solana Mobile Wallet Adapter (MWA)**.

> **Track:** `Long Tail: Seeker Mobile Apps with CoinGecko Data`  
> **Built From Scratch:** December 1–15, 2026 (scaffolded from `npx solana-mobile@latest create --template expo-kit-wallet`)  
> **Installable Android APK (v1.1.1):** [Download owoda-v1.1.1.apk](https://github.com/xavierScript/owoda/releases/download/v1.1.1/owoda-v1.1.1.apk) · ([Latest Release](https://github.com/xavierScript/owoda/releases/latest))  
> **3-Minute Demo Video:** [Watch Owoda 2:13 Demo on YouTube](https://youtu.be/cbUShI06ZA0)  
> **Live Product Website:** [useowoda.vercel.app](https://useowoda.vercel.app)  
> **Live Devnet Anchor Program (`owoda_safelock`):** [`9b9JDAhacTsWhrXCJJoQN2dt3FfbjWtXB4qr868iktCn`](https://explorer.solana.com/address/9b9JDAhacTsWhrXCJJoQN2dt3FfbjWtXB4qr868iktCn?cluster=devnet)

---

## 60-Second Judge Quick-Test Guide

1. **Install APKs & Fund Devnet:** Install the **Owoda APK** (link above) and [Solana Mobile Fake Wallet](https://github.com/solana-mobile/mobile-wallet-adapter/releases) on any Android phone or emulator (Owoda runs safely on **Solana Devnet**; if your test wallet needs Devnet SOL for signing, grab 1 SOL in 5 seconds at [faucet.solana.com](https://faucet.solana.com)).
2. **Connect & Explore Live Naira Data:** Open Owoda → tap **Get Started** (or **Skip**) → tap **Connect Wallet & Start** (or tap **Try Live Demo First** to explore live CoinGecko Solana Wallet Balances & Profit in `₦` immediately without connecting), toggle the **Eye icon** for Balance Privacy, and open **Markets → Stocks & Gold** to test the **Naira FX Shield** (`30D | 90D | 1Y`).
3. **Test On-Chain SafeLock (`owoda_safelock`):** Tap **Owoda Save** on Home → create a **1 min Demo** SafeLock vault on Devnet → tap **Locked On-Chain** early to see Solana's `Clock` guard enforce the lock (`VaultStillLocked`), wait 60s, and tap **Withdraw Full SOL** to reclaim full SOL + rent — or create a flexible **Target Save** goal.
4. **Test Merchant SoundBox POS + Analytics + `0.25%` Fee Split:** Flip the top pill from **Personal → Business** → enter `₦5,000` on the built-in POS keypad → generate QR → tap **Open Checkout** (single-phone testing works out of the box) → review the **CoinGecko Token Safety Guard** and transparent **`0.25%` (cap `₦500`) POS fee** (`0%` for Verified Seeker SGT merchants) → tap **Approve & Pay** → **hear Owoda SoundBox announce the confirmed Naira payment out loud** → check the live **Sales Analytics** 7-day chart & tap **Export CSV** on Business Home.

---

## Screenshots

| Personal Home (`₦` + Owoda Save) | Business POS & 7-Day Analytics | Verified 2-Phone POS Receipt | Naira FX Shield & Tokenized RWAs |
| :---: | :---: | :---: | :---: |
| <img src="dapp-store/assets/screenshot-1.png" width="210" alt="Owoda Personal Home in Naira with Owoda Save" /> | <img src="dapp-store/assets/screenshot-2.png" width="210" alt="Owoda Business Mode 7-Day Naira Sales Analytics" /> | <img src="dapp-store/assets/screenshot-3.png" width="210" alt="Owoda Live Verified Solana Pay POS Receipt and Push Notification" /> | <img src="dapp-store/assets/screenshot-4.png" width="210" alt="Owoda Naira FX Shield and Tokenized Stocks and Gold" /> |

---

## Verified On-Chain Transactions (Solana Devnet)

Every core Solana flow in Owoda is live and independently verifiable on Solana Explorer:

| Flow | Details | Solana Devnet Explorer |
| :--- | :--- | :--- |
| **2-Phone Live POS Checkout (Demo Video & Screenshot #3)** | `₦7,000` (`0.090388 SOL`) atomic merchant + `0.25%` fee split with `owoda:cmxnqmdbq000jez3fpdpuohto` memo | [`TUEjEgWV...kMAtZSvr`](https://explorer.solana.com/tx/TUEjEgWVycyks45hkF8M5wFF8BhJz9ksoUgXAQPNmwaRHP8KdrjWoSc2KSpM7NDzqvqL23dq8aUSziXkMAtZSvr?cluster=devnet) |
| **Merchant POS Settlement (`₦5,000`)** | `0.063163 SOL` Solana Pay invoice settlement with `owoda:cmxlsex3x0004ez3fx92h6n2j` memo | [`4FT2Ckja...p2Gg4hLL`](https://explorer.solana.com/tx/4FT2CkjaEkob8DTPmA6XJUNs2HKjbRi5C53qNdDLdNonQeduWmM6RaVjv2piGxGtQNZLcWCV7v5qBZX2p2Gg4hLL?cluster=devnet) |
| **Owoda Save — Anchor `CreateLock`** | Non-custodial time-locked SOL PDA vault created via `owoda_safelock` | [`458HCYec...ZpLijhMc`](https://explorer.solana.com/tx/458HCYec4NZo2ALuSU48RgsCbYuBPfKUt16BZuZqWKiceV83DPVcJkmEFwGoGy1Quk1tg2LFp9LhUt8fZpLijhMc?cluster=devnet) |
| **Owoda Save — Anchor `WithdrawLock`** | Post-maturity full SOL + rent reclaim closing the SafeLock PDA | [`2X5YtfoX...YJFG1JKd`](https://explorer.solana.com/tx/2X5YtfoXk9yJnMDrJvQsKdeKwubFXJM9ER2pV19xM5zh7h5uogLTcP7LSzFmQ5VvqbkvJ2soBVvnkjhmYJFG1JKd?cluster=devnet) |
| **Deployed Anchor Program (`owoda_safelock`)** | Program ID & on-chain Anchor IDL (`EHKtKLwr...oSVeEUrM8`) | [`9b9JDAha...r868iktCn`](https://explorer.solana.com/address/9b9JDAhacTsWhrXCJJoQN2dt3FfbjWtXB4qr868iktCn?cluster=devnet) |

---

## Why Owoda Exists (One Account, Two Modes)

Nigerian crypto earners, freelancers, and small business owners hold SOL and USDC on Solana yet **live, budget, split bills, save for rent, and price goods in ₦ Naira**.

- **Personal Mode (Buyer):** Live Naira balances & Profit with 1-tap **Balance Privacy (`₦ •••••`)**, **MMKV offline snapshot cache** for spotty networks, **Receive SOL QR & 1-tap copy address** with automatic **incoming SOL notifications**, **Owoda Save** (**SafeLock** on-chain timed SOL vaults + **Target Save** goals with weekly reminders), **Send in ₦** to `.skr` names or **Saved Beneficiaries**, **Split Bill & Request ₦** (`1–12` people via QR/WhatsApp), **Naira FX Shield**, **Token Safety Guard** (liquidity, top 10 whale holders, live buy/sell tape), **Tokenized US Stocks & Gold in ₦**, and **Price Watch** push alerts.
- **Business Mode (Merchant POS):** Built-in phone-native ₦ POS keypad (zero soft keyboard), expiring **Solana Pay** QR invoices, **Owoda SoundBox** spoken Nigerian-English voice confirmation on verified on-chain settlement (eliminating fake transfer screenshots), **Sales Analytics** (7-day Naira bar chart, paid conversion rate, token payment mix, net take-home vs. fees, and receipt-time ₦ vs. live crypto holding value shift), and 1-tap **RFC-4180 CSV statement export**.

---

## Business Model & Seeker SGT Utility

| Action | Fee | Custody |
| :--- | :--- | :--- |
| **P2P Send ₦ & Split Bill** | **Free** | Direct wallet-to-wallet |
| **Owoda Save (SafeLock & Target Save)** | **Free** | User's own PDA / own wallet |
| **Markets, Safety Guard & FX Shield** | **Free** | Read-only CoinGecko data |
| **Merchant POS Settlement** | **`0.25%` (capped at `₦500`)** | Atomic 2-instruction Solana split (3–6× cheaper than Nigerian card/POS rails) |
| **Verified Seeker (SGT) Merchants** | **`0%` POS Fee** | Server-verified SIWS + mainnet Token-2022 SGT check |

---

## Field Testing & Early User Feedback (Dec 2026)

- **Early Tester Feedback & Mainnet Waitlist Form:** [forms.gle/ujbvGA45rC83uyuT8](https://forms.gle/ujbvGA45rC83uyuT8) *(also accessible in-app under **Profile → Send Feedback / Report a Bug**)*
- **Early Traction:** `4` early respondents (`3` hands-on Android APK installs on real phones + `1` Mainnet waitlist signup, `4/4` Mainnet early-access opt-ins, average clarity rating `3.75/5`).
- **Top Standout Features:** **Owoda Save — SafeLock & Target Save (`75%`)**, **Live Naira balances & profit (`50%`)**, and **Naira FX Shield (`25%`)**. Testers noted *"Feels smooth, easy, and straight to the point"* and *"Overall, navigating Owoda has been seamless."*
- **Top Requested Mainnet Features:** **Everyday Nigerian bills with crypto — airtime, data, electricity, cable TV (`75%`)**, **Direct Naira bank payouts via licensed partners (`50%`)**, **Pay with any token at a shop counter (`25%`)**, plus an unprompted write-in asking for **in-app stock investing while spending & saving** — directly validating our CoinGecko Tokenized Stocks & Gold (RWA) layer and Phase 1–3 roadmap.
- **Shipped in `v1.1.1` Directly From Tester Feedback:**
  1. **Faster, Value-First Onboarding:** Two testers flagged that the 4-step setup felt heavy and didn't immediately answer *"Why am I here?"* → Rebuilt into a **2-screen plain-English flow** showing exact everyday Naira use-cases up front, with *"Try Live Demo First"* auto-enabling a live disconnected `Demo Portfolio` so explorers never hit an empty `₦0` screen.
  2. **Discreet Android Tap Feel:** Removed noisy motor vibrations from onboarding cards and routine navigation taps app-wide, reserving crisp haptics for completed financial actions and copies.
  3. **Smoother Phantom / MWA Devnet Signing:** Eliminated cross-RPC `minContextSlot` stalls (`0n`), wired live `useowoda.vercel.app` + app icon into MWA `AppIdentity` & SIWS config, reduced confirmation RPC polling load, and added clear Devnet guidance for Phantom users.

---

## How CoinGecko API Is Used

All CoinGecko calls run strictly through the **Owoda Render Backend Proxy** (`api/src/services/coingecko.ts`) — **zero API keys are ever bundled into the Android APK or committed to git**. `"Data provided by CoinGecko"` attribution linking to `coingecko.com` is displayed across all 15 data views and modals.

| Product Feature | CoinGecko Endpoints Used | What It Powers in Owoda |
| :--- | :--- | :--- |
| **Live Naira Valuation Engine** | `GET /simple/price?vs_currencies=ngn,usd` | Real-time NGN prices for SOL, USDC, SKR, USDT, BONK, JUP and live `USD → NGN` conversion for 51M+ SPL tokens |
| **Wallet Intelligence & PnL** | `GET /onchain/wallets/{address}/balances?networks=solana`<br>`GET /onchain/wallets/{address}/pnl?networks=solana`<br>`GET /onchain/networks/solana/wallets/{address}/transfers` | Full Solana portfolio holdings, realized PnL, and unrealized PnL converted into live ₦ Naira |
| **Pre-Pay Token Safety Guard** | `GET /onchain/networks/solana/tokens/{address}/info`<br>`GET /onchain/networks/solana/tokens/{address}/top_holders`<br>`GET /onchain/networks/solana/tokens/{address}/pools`<br>`GET /onchain/networks/solana/pools/{pool}/trades`<br>`GET /onchain/simple/networks/solana/token_price/{addresses}` | Evaluates `gt_verified`, `gt_score`, `mint_authority`, `freeze_authority`, `is_honeypot`, top-10 whale holders, pool liquidity, and live buy/sell trade tape in ₦ into a plain-language **SAFE / CAUTION / HIGH RISK** audit before MWA signing |
| **Naira FX Shield (Historical)** | `GET /coins/{id}/market_chart?vs_currency=ngn&days=30\|90\|365` | Historical 30D / 90D / 1Y NGN value comparison for USDC, Gold (`XAUT`), and SOL with inline NGN sparklines and honest historical-data disclaimers |
| **Tokenized Stocks, ETFs & Gold (RWA)** | `GET /rwas/markets`<br>`GET /rwas/{id}`<br>`GET /rwas/{id}/tickers` | Surfaces tokenized US stocks, ETFs, and Gold priced live in Nigerian Naira with issuer metadata and liquidity venues |
| **Solana Discover & NGN Charts** | `GET /coins/megafilter?asset_platform_id=solana`<br>`GET /onchain/networks/solana/trending_pools`<br>`GET /onchain/search/pools`<br>`GET /onchain/networks/solana/pools/{pool}/ohlcv/{timeframe}` | Trending Solana pools, Megafilter discovery, mint/symbol search, and `1h` / `24h` / `7d` OHLCV charts in ₦ |
| **Owoda Save (SafeLock & Target Save)** | `GET /simple/price?vs_currencies=ngn,usd` at deposit & live views | Values on-chain SafeLock SOL vaults in real-time ₦, locks deposit-time ₦ cost basis for Target Save goals, and computes live FX gain/loss vs. goal progress |
| **Smart Price Watch Alerts** | Scheduled backend worker polling live prices & pool liquidity | Push notifications for NGN price targets, 24h % swings, and pool liquidity drops with per-rule cooldowns |
| **Merchant Sales Analytics & CSV** | `GET /simple/price` at invoice quote, on-chain receipt, and live view | Powers the 7-day Naira sales chart, token payment mix, receipt-time vs. live crypto holding FX delta, net fee summary, and RFC-4180 CSV statements |

---

## How Solana Mobile Is Used

- **Official Solana Mobile Template**: Scaffolded directly with `npx solana-mobile@latest create mobile --template expo-kit-wallet` (`@solana/kit` + `@wallet-ui/react-native-kit` + Uniwind).
- **Mobile Wallet Adapter (MWA)**: Native Android wallet connection, Sign-in-with-Solana (`signIn`), and transaction signing (`signAndSendTransactionMessageWithSigners`) tested on real Android hardware and Fake Wallet.
- **Custom On-Chain Anchor Program (`owoda_safelock`)**: Non-custodial Anchor 1.2.2 time-locked SOL savings PDA program deployed and verified end-to-end on Solana Devnet ([`9b9JDAhacTsWhrXCJJoQN2dt3FfbjWtXB4qr868iktCn`](https://explorer.solana.com/address/9b9JDAhacTsWhrXCJJoQN2dt3FfbjWtXB4qr868iktCn?cluster=devnet), on-chain IDL `EHKtKLwrbFXuLsBjadxjLeqQwi6NijaDNK3oSVeEUrM8`). Pure `@solana/kit` mobile client builds `create_lock`, `deposit_lock`, and `withdraw_lock` instructions with on-chain `Clock` enforcement (`VaultStillLocked` error `6004`) and full SOL + rent reclaim on PDA close.
- **Solana Pay Checkout & Atomic Settlement**: Merchant QR codes encode standard `solana:` URIs with unique 32-byte `reference` public keys and `owoda:<invoiceId>` memos. Checkout atomically settles merchant net + `0.25%` (cap `₦500`) POS micro-fee (`0%` if SGT-verified) in a single transaction with idempotent ATA creation, fee solvency checks, and backend replay protection.
- **All 3 Seeker Ecosystem Integrations**:
  - **Seeker Genesis Token (SGT)**: Server-side SIWS + mainnet Token-2022 SGT check (`@solana/wallet-standard-util` & `@solana-mobile/skr-genesis-token`) awarding the **Verified Seeker** badge and **`0%` Merchant POS fee waiver**.
  - **`.skr` Seeker Domains**: Live non-cached mainnet forward resolution + cached reverse resolution via `@solana-mobile/skr-domain`.
  - **`SKR` Token**: Native tracked, charted, and safety-audited asset (`SKRbvo6Gf7GondiT3BbTfuRDPqLWei4j2Qy2NPGZhW3`).
- **Phone-Only Native Hardware & Reliability**: Live Android Camera QR Scanner (`expo-camera`), **Owoda SoundBox** spoken Naira confirmations (`expo-speech`), 1-tap Clipboard & Receive QR (`expo-clipboard` + `react-native-qrcode-svg`), Haptics (`expo-haptics`), Push, Incoming SOL & Weekly Savings Reminders (`expo-notifications`), MMKV offline rate caching (`react-native-mmkv`), branded Error Boundary recovery, and Android Share Sheet receipts & CSV export.
- **Solana dApp Store Ready**: Dedicated `dapp-store` APK build profile in [mobile/eas.json](mobile/eas.json), publishing guide & store copy in [dapp-store/README.md](dapp-store/README.md), store icon & 1200×600 feature banner in `dapp-store/assets/`, and live Privacy Policy in `web/`.

> **Hardware & Seeker Testing Transparency:** Owoda was built and end-to-end tested on standard Android hardware + Solana Mobile Fake Wallet (no physical Seeker device on hand). Live `SKR` Naira pricing/safety, live mainnet `.skr` domain resolution (`@solana-mobile/skr-domain`), and the full server-side SIWS + Token-2022 SGT verification flow (`@solana-mobile/skr-genesis-token`, verified on the standard-wallet non-SGT path) run live on our Render backend; positive SGT ownership (`0%` POS fee waiver) is implemented to the official Solana Mobile SDK specification and ready to verify in one tap by any judge running Owoda on a Seeker device.

---

## Repository Structure

```text
owoda/
├── api/                        # Node.js + Fastify + Prisma (PostgreSQL) CoinGecko proxy, savings & payment verifier
├── mobile/                     # Native Android app (Expo + React Native + @solana/kit + MWA)
├── programs/owoda_safelock/    # Anchor 1.2.2 non-custodial time-locked SOL savings program + IDL + Devnet E2E test
├── dapp-store/                 # Solana dApp Store submission pack (store copy, CLI commands, icon & 1200x600 banner)
├── web/                        # Public-facing Next.js product, about & privacy website (deployed on Vercel)
└── render.yaml                 # One-click Render Blueprint (API + Managed PostgreSQL)
```

---

## Setup & Deployment

### 1. Deploy Backend on Render (Recommended)

1. Push this repository to GitHub.
2. In the [Render Dashboard](https://dashboard.render.com), choose **New → Blueprint** and select your repo (`render.yaml` provisions both `owoda-api` and `owoda-db` PostgreSQL automatically).
3. In `owoda-api` environment settings, set your secret **`COINGECKO_API_KEY`** (never commit it to git).
4. Verify live health at `https://<your-render-service>.onrender.com/health`. *(Tip: add a free 5-minute uptime ping on `/health` during judging so Render never cold-starts.)*

### 2. Run Backend Locally

```bash
cd api
cp .env.example .env
# Fill in DATABASE_URL and COINGECKO_API_KEY in api/.env
npm install
npm run db:push
npm run dev
```

### 3. Build Installable Android APK (Cloud via EAS)

```bash
cd mobile
cp .env.example .env
# Set EXPO_PUBLIC_API_URL=https://<your-render-service>.onrender.com in mobile/.env
npm install
npx eas-cli login
# Standalone APK for judges & testers:
npx eas-cli build --platform android --profile preview
# Signed APK for Solana dApp Store submission:
npx eas-cli build --platform android --profile dapp-store
```

---

## Coming Soon & Post-Hackathon Roadmap to Mainnet

- **Current Release (`v1.1` Devnet Preview):** Live CoinGecko market data, Naira FX Shield, Tokenized Stocks & Gold (RWAs), Pre-Pay Safety Guard, Price Watch, Merchant Sales Analytics, and SoundBox POS run on live market data today; transactions and `owoda_safelock` run safely on Solana Devnet.
- **Phase 1 — Ship to Mainnet ASAP (`v1.2`, Without SafeLock):** Launch Owoda immediately on **Solana Mainnet** and the **Solana dApp Store** with every zero-custom-contract feature ready out of the box (Naira Portfolio, Pre-Pay Safety Guard, FX Shield, Stocks & Gold, P2P Send ₦ & Split Bill, **Target Save**, **SoundBox Merchant POS + 7-Day Sales Analytics + CSV**, and Price Watch). **SafeLock stays paused/Devnet-only** during Phase 1 so real users can ship and transact immediately without exposure to unaudited vault code.
- **Phase 2 — Audited, Immutable SafeLock & Compliance Safeguards:** Complete an independent security audit and fuzzing on `owoda_safelock`, then deploy to Mainnet with upgrade authority permanently revoked (`--final`). SafeLock remains strictly **non-custodial** (one isolated PDA per user, zero pooled funds, zero admin/pause keys, zero promised APY or interest) with clear in-app self-custody disclosures (not a bank deposit, not NDIC-insured, irreversible lock duration) and conservative initial rollout caps.
- **Phase 3 — Yellowstone gRPC, Everyday Nigerian Bills & Licensed Naira Rails:**
  - **Yellowstone gRPC Real-Time Indexing:** Upgrade merchant verification from HTTP polling to Triton Yellowstone Geyser gRPC streaming for sub-second settlement detection and instant SoundBox voice announcements.
  - **Everyday Nigerian Bills with Crypto:** Spend SOL or USDC directly in ₦ for **airtime, mobile data (MTN, Airtel, Glo, 9mobile), prepaid/postpaid DISCO electricity tokens, and cable TV (DStv/GOtv/Startimes)** via licensed Nigerian bill-payment aggregators.
  - **Tiered KYC & Regulated Naira Off-Ramps:** Isolate all NGN bank payouts behind **SEC/CBN-compliant licensed partners (e.g., Yellow Card)** with optional NIN/BVN tiered KYC, keeping Owoda's core on-chain wallet and savings tools strictly self-custodial.
  - **Any-Token Checkout & 1-Tap RWA Investing:** Jupiter-routed *"pay with any SPL token, settle in USDC"* merchant checkout plus 1-tap buying of tokenized US stocks & gold directly from Owoda's live Naira Markets.
