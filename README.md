# Owoda — Your Crypto. Your Spending. Your Naira.

**Owoda** is a native Android Solana spending & merchant companion built for Nigeria, powered by **CoinGecko Analyst API** and **Solana Mobile Wallet Adapter (MWA)**.

One account, two seamless modes (**Buyer** ↔ **Merchant**):
- **Buyers** see their Solana holdings and realized/unrealized PnL in **₦ Naira** (with 1-tap **Balance Privacy** masking), send ₦ to `.skr` names or **Saved Beneficiaries**, **Split Bills & Request ₦** via QR/WhatsApp, save in crypto via **Owoda Save** (**SafeLock** on-chain Anchor PDA vaults + **Target Save** goals), compare historical NGN performance in the **Naira FX Shield**, audit tokens with the **CoinGecko Token Safety Guard**, and set **Price Watch** push alerts.
- **Merchants** create **₦ Naira** invoices without crypto math, display verifiable **Solana Pay** QR codes, hear instant **Owoda SoundBox** voice announcements when payments settle on-chain, track receipt-time ₦ vs. live crypto value, and export **RFC-4180 CSV statements**.

> **Live Devnet Anchor Program (`owoda_safelock`):** `9b9JDAhacTsWhrXCJJoQN2dt3FfbjWtXB4qr868iktCn` ([View on Solana Explorer](https://explorer.solana.com/address/9b9JDAhacTsWhrXCJJoQN2dt3FfbjWtXB4qr868iktCn?cluster=devnet))  
> **Installable Android APK:** `[Attach GitHub Release APK URL here after EAS build]`  
> **3-Minute Demo Video:** `[Attach YouTube / Loom / X URL here]`

---

## Screenshots

> Add 2–4 screenshots or GIFs here before submission (Home NGN Portfolio, Camera QR Scanner + CoinGecko Safety Guard, Merchant ₦ POS QR, Markets & Price Watch).

---

## How CoinGecko API Is Used

All CoinGecko calls run strictly through the **Owoda Render Backend Proxy** (`api/src/services/coingecko.ts`) — **no API keys are ever bundled into the Android APK**. CoinGecko attribution is displayed across every market, portfolio, checkout, and alert screen.

| Product Feature | CoinGecko Endpoints Used | What It Powers in Owoda |
| :--- | :--- | :--- |
| **Live Naira Valuation Engine** | `GET /simple/price?vs_currencies=ngn,usd` | Real-time NGN prices for SOL, USDC, SKR, USDT, BONK, JUP and live `USD → NGN` conversion for all 51M+ SPL tokens |
| **Wallet Intelligence & PnL** | `GET /onchain/wallets/{address}/balances?networks=solana`<br>`GET /onchain/wallets/{address}/pnl?networks=solana`<br>`GET /onchain/networks/solana/wallets/{address}/transfers` | Full Solana portfolio holdings, realized PnL, and unrealized PnL converted into live ₦ Naira |
| **Scan-Before-You-Buy / Pre-Pay Safety Guard** | `GET /onchain/networks/solana/tokens/{address}/info`<br>`GET /onchain/networks/solana/tokens/{address}/top_holders`<br>`GET /onchain/networks/solana/tokens/{address}/pools`<br>`GET /onchain/networks/solana/pools/{pool}/trades`<br>`GET /onchain/simple/networks/solana/token_price/{addresses}` | Evaluates `gt_verified`, `gt_score`, `mint_authority`, `freeze_authority`, `is_honeypot`, top-10 whale holders, pool liquidity, and live buy/sell trade tape in ₦ into a plain-language **SAFE / CAUTION / HIGH RISK** audit before MWA signing |
| **Tokenized Stocks, ETFs & Gold (RWA) in ₦** | `GET /rwas/markets`<br>`GET /rwas/{id}`<br>`GET /rwas/{id}/tickers` | Surfaces tokenized US stocks, ETFs, and Gold priced live in Nigerian Naira with issuer metadata and liquidity venues |
| **Solana Discover & NGN Charts** | `GET /coins/megafilter?asset_platform_id=solana`<br>`GET /onchain/networks/solana/trending_pools`<br>`GET /onchain/search/pools`<br>`GET /onchain/networks/solana/pools/{pool}/ohlcv/{timeframe}` | Trending Solana pools, Megafilter discovery, mint/symbol search, and `1h` / `24h` / `7d` OHLCV price charts in ₦ |
| **Smart Price Watch Alerts** | Scheduled backend worker polling live prices & pool liquidity | Push notifications for NGN price thresholds, 24h % swings, and pool liquidity drops with per-rule cooldowns |
| **Naira FX Shield (Historical Comparison)** | `GET /coins/{id}/market_chart?vs_currency=ngn&days=30\|90\|365` | Historical 30D / 90D / 1Y NGN value comparison for USDC, Gold (XAUT), and SOL with inline NGN sparklines and honest historical-data disclaimers |
| **Owoda Save (SafeLock & Target Save)** | `GET /simple/price?vs_currencies=ngn,usd` at deposit & live views | Values on-chain SafeLock SOL vaults in real-time ₦, locks deposit-time ₦ cost basis for Target Save goals, and computes live FX gain/loss vs. goal progress |
| **Merchant Naira Accounting & CSV Export** | `GET /simple/price` at invoice quote, on-chain receipt, and live view | Separates invoiced ₦, receipt-time ₦ revenue, live crypto holding FX delta, and exports RFC-4180 CSV statements |

---

## How Solana Mobile Is Used

- **Official Solana Mobile Template**: Scaffolded directly with `npx solana-mobile@latest create mobile --template expo-kit-wallet` (`@solana/kit` + `@wallet-ui/react-native-kit` + Uniwind).
- **Mobile Wallet Adapter (MWA)**: Native Android wallet connection, Sign-in-with-Solana (`signIn`), and transaction signing (`signAndSendTransactionMessageWithSigners`) tested with Fake Wallet and Solana mobile wallets.
- **Solana Pay Checkout & On-Chain Verification**: Merchant QR codes encode standard `solana:` URIs with unique 32-byte `reference` public keys and `owoda:<invoiceId>` memos. Payments support both native **SOL** and **SPL tokens (USDC / SKR)** with idempotent ATA creation, fee solvency checks, on-chain blockhash confirmation, and backend replay protection.
- **Seeker Ecosystem Support**:
  - **Seeker Genesis Token (SGT)**: Full two-step server-side verification (`POST /api/seeker/siws/nonce` + `POST /api/seeker/siws/verify` using `@solana/wallet-standard-util` & `@solana-mobile/skr-genesis-token`) awarding a **Verified Seeker** badge on Profile & Merchant checkout.
  - **`.skr` Seeker Domains**: Live mainnet forward & reverse resolution via `@solana-mobile/skr-domain` (forward payment lookups are never cached).
  - **`SKR` Token**: First-class tracked, charted, safety-checked, and accepted payment asset (`SKRbvo6Gf7GondiT3BbTfuRDPqLWei4j2Qy2NPGZhW3`).
- **On-Chain Anchor SafeLock Program (`owoda_safelock`)**: Non-custodial time-locked SOL savings PDA program deployed on Solana Devnet (`9b9JDAhacTsWhrXCJJoQN2dt3FfbjWtXB4qr868iktCn`, IDL published on-chain). Supports `create_lock`, `deposit_lock`, and `withdraw_lock` with on-chain `Clock` enforcement (`VaultStillLocked` error `6004`), `1 min` Demo Lock + `7d / 30d / 90d / 180d` lockups, and full SOL + rent reclaim on PDA close via pure `@solana/kit` instructions.
- **Phone-Native Hardware**: Live Android Camera QR Scanner (`expo-camera`), **Owoda SoundBox** spoken Naira payment alerts (`expo-speech`), Haptics (`expo-haptics`), Native Push & Weekly Savings Reminder Notifications (`expo-notifications`), and Android Share Sheet receipts & CSV statements.

---

## Repository Structure

```text
owoda/
├── api/                        # Node.js + Fastify + Prisma (PostgreSQL) CoinGecko proxy, savings & payment verifier
├── mobile/                     # Native Android app (Expo + React Native + @solana/kit + MWA)
├── programs/owoda_safelock/    # Anchor 1.2.2 non-custodial time-locked SOL savings program + IDL + Devnet E2E test
├── web/                        # Public-facing Next.js product & about website (deployed on Vercel)
└── render.yaml                 # One-click Render Blueprint (API + Managed PostgreSQL)
```

---

## Setup & Deployment

### 1. Deploy Backend on Render (Recommended)

1. Push this repository to GitHub.
2. In the [Render Dashboard](https://dashboard.render.com), choose **New → Blueprint** and select your repo (`render.yaml` provisions both `owoda-api` and `owoda-db` PostgreSQL automatically).
3. In the `owoda-api` service environment settings, set your secret **`COINGECKO_API_KEY`** (never commit it to git).
4. Verify live health at `https://<your-render-service>.onrender.com/health`.

### 2. Run Backend Locally

```bash
cd api
cp .env.example .env
# Fill in DATABASE_URL and COINGECKO_API_KEY in api/.env
npm install
npm run db:push
npm run dev
```

### 3. Build Installable Android APK (Cloud via EAS — No Local Android Studio Needed)

```bash
cd mobile
cp .env.example .env
# Set EXPO_PUBLIC_API_URL=https://<your-render-service>.onrender.com in mobile/.env
npm install
npx eas-cli login
npx eas-cli build --platform android --profile preview
```

Or build locally if Android SDK & JDK are installed:

```bash
cd mobile
npm run android
```

### 4. Testing with Fake Wallet (For Judges)

1. Install the Owoda APK and the [Solana Mobile Fake Wallet APK](https://github.com/solana-mobile/mobile-wallet-adapter/releases) on any Android device or emulator.
2. Open **Owoda** (defaults to **Solana Devnet** for safe testing) and tap **Connect Solana Wallet** → select **Fake Wallet**.
3. Tap **Preview Mainnet PnL** on Home to inspect live CoinGecko Solana Wallet Balances & PnL in ₦ Naira even on a brand-new Devnet Fake Wallet.
4. Switch the top pill to **Merchant**, create a `₦5,000` SOL invoice QR, tap **Open Checkout** (or scan from another phone), review the **CoinGecko Safety Guard**, and tap **Approve & Pay** to complete an end-to-end MWA Devnet transaction, hear the **Owoda SoundBox** voice confirmation, and export a **CSV Statement**.
5. Open **Owoda Save** from Buyer Home to create a **1-minute Demo SafeLock** on Solana Devnet, watch the on-chain countdown enforce the lock, then tap **Withdraw SOL + Rent** to reclaim full SOL + rent — or create a **Target Save** goal with live CoinGecko FX tracking.
6. Open **Markets → Stocks & Gold** to test the **Naira FX Shield** (`30D | 90D | 1Y`) and **Markets → Watch** to evaluate live CoinGecko NGN & Liquidity Drop alerts.

---

## Post-Hackathon Roadmap

- **Phase 2**: Regulated NGN bank off-ramp integration (Yellow Card KYB/partner onboarding) for direct merchant bank settlements.
- **Phase 3**: Multi-token checkout via Jupiter swap routing (buyer spends any SPL token, merchant settles in USDC).
- **Phase 4**: Solana dApp Store submission, NFC tap-to-pay, and multi-chain wallet expansion.
