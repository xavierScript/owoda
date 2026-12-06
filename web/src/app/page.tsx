import Link from 'next/link'
import { FeatureMarquee } from '@/components/feature-marquee'
import { BuyerPhonePreview } from '@/components/phone-previews'
import { StackedShowcase } from '@/components/stacked-showcase'

const APK_RELEASE_URL =
  process.env.NEXT_PUBLIC_APK_URL || 'https://github.com/your-org/owoda/releases/latest'
const GITHUB_REPO_URL = process.env.NEXT_PUBLIC_GITHUB_URL || 'https://github.com/your-org/owoda'

export default function HomePage() {
  return (
    <div>
      {/* Wide Editorial Hero */}
      <section className="mx-auto max-w-7xl px-6 pb-16 pt-12 sm:px-10 sm:pb-20 sm:pt-18 lg:px-14">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <h1 className="text-4xl font-semibold leading-[1.06] tracking-[-0.03em] text-[#141A16] sm:text-[54px]">
              Your crypto.
              <br />
              Your spending.
              <br />
              <span className="text-[#0E5E45]">Your Naira.</span>
            </h1>

            <p className="max-w-xl text-[15px] leading-7 text-[#59645D] sm:text-[17px] sm:leading-[1.65]">
              Owoda is a native Android app built for Nigeria. Price your Solana portfolio and
              tokenized stocks &amp; gold in Naira, save in non-custodial on-chain SafeLock vaults
              and Target Save goals, split bills or send ₦ to .skr names, and run a voice-announced
              SoundBox POS without crypto guesswork.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={APK_RELEASE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-[#0E5E45] px-5 py-3 text-[13px] font-medium text-white transition-colors hover:bg-[#0A4B37]"
              >
                Download Android APK →
              </a>
              <Link
                href="/about"
                className="rounded-xl border border-[#E8EAE4] bg-white px-5 py-3 text-[13px] font-medium text-[#141A16] transition-colors hover:bg-[#F3F3EF]"
              >
                Read about Owoda
              </Link>
            </div>

            <div className="grid max-w-xl grid-cols-3 gap-6 border-t border-[#E8EAE4] pt-6 text-xs">
              <div>
                <p className="font-medium text-[#141A16]">Non-custodial</p>
                <p className="mt-0.5 text-[#59645D]">Devnet &amp; Mainnet MWA</p>
              </div>
              <div>
                <p className="font-medium text-[#141A16]">Crypto + RWAs in ₦</p>
                <p className="mt-0.5 text-[#59645D]">Solana, US Stocks &amp; Gold</p>
              </div>
              <div>
                <p className="font-medium text-[#141A16]">2 modes, 1 app</p>
                <p className="mt-0.5 text-[#59645D]">Buyer &amp; Merchant POS</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <BuyerPhonePreview />
          </div>
        </div>
      </section>

      {/* Auto-Scrolling Feature Carousel */}
      <FeatureMarquee />

      {/* 01 / Made For Your Everyday — Sage & Warm Sand Split Feature Cards */}
      <section id="modes" className="mx-auto max-w-7xl px-6 pb-10 pt-16 sm:px-10 sm:pt-20 lg:px-14">
        <div className="max-w-2xl space-y-2.5">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#59645D]">
            01 / MADE FOR YOUR EVERYDAY
          </p>
          <h2 className="text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-[#141A16] sm:text-[42px]">
            Your money. More clarity.
            <br />
            <span className="text-[#0E5E45]">For people &amp; businesses across Nigeria.</span>
          </h2>
          <p className="max-w-lg pt-1 text-[15px] leading-7 text-[#59645D]">
            Start with a 4-step guided setup, browse live Naira crypto and stock prices right away,
            then switch smoothly between personal spending and merchant POS anytime.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {/* Left Card — Soft Sage (#E3EAE5) for Buyers */}
          <div className="group flex flex-col justify-between rounded-[28px] bg-[#E3EAE5] p-8 sm:p-10">
            <div className="space-y-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#4E5E55]">
                01 / FOR BUYERS
              </p>
              <h3 className="text-2xl font-semibold leading-tight tracking-[-0.025em] text-[#141A16] sm:text-[32px]">
                Check before you spend.
                <br />
                Send in ₦ anytime.
              </h3>
              <p className="max-w-md text-[14px] leading-6 text-[#4D5A53]">
                Scan merchant QRs, send SOL or USDC by Naira amount to any .skr name, and audit
                CoinGecko liquidity, top 10 whale holders, and live buy/sell pressure before signing.
              </p>
            </div>

            {/* Tilted stacked cards visual */}
            <div className="my-10 flex flex-col items-center">
              <div className="w-full max-w-[310px] -rotate-2 rounded-2xl bg-white px-5 py-4 shadow-[0_14px_34px_-16px_rgba(20,26,22,0.16)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:-rotate-1">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF4EF] text-sm font-medium text-[#0E5E45]">
                    ₦
                  </span>
                  <div>
                    <p className="text-sm font-medium text-[#141A16]">Send ₦10,000 or scan QR</p>
                    <p className="text-xs text-[#59645D]">Live .skr resolution &amp; NGN quote</p>
                  </div>
                </div>
              </div>

              <div className="z-10 -my-2.5 rounded-full bg-[#0E5E45] px-4 py-1.5 text-[11px] font-medium text-white shadow-sm">
                CoinGecko Safe · 92/100 · 64% Buys
              </div>

              <div className="w-full max-w-[310px] rotate-2 rounded-2xl bg-white px-5 py-4 shadow-[0_14px_34px_-16px_rgba(20,26,22,0.16)] transition-transform duration-300 group-hover:translate-y-1 group-hover:rotate-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF4EF] text-sm font-medium text-[#0E5E45]">
                      ◎
                    </span>
                    <div>
                      <p className="text-sm font-medium text-[#141A16]">MWA wallet approves</p>
                      <p className="text-xs text-[#59645D]">Verified receipt saved to Activity</p>
                    </div>
                  </div>
                  <span className="text-sm font-medium text-[#0E5E45]">✓</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#CED8D1] pt-5 text-xs font-medium text-[#0E5E45]">
              <span>Works on Devnet &amp; Mainnet</span>
              <Link href="/about" className="hover:underline">
                Learn more →
              </Link>
            </div>
          </div>

          {/* Right Card — Warm Sand (#EDE1D1) for Merchants */}
          <div className="group flex flex-col justify-between rounded-[28px] bg-[#EDE1D1] p-8 sm:p-10">
            <div className="space-y-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#66594A]">
                02 / FOR MERCHANTS
              </p>
              <h3 className="text-2xl font-semibold leading-tight tracking-[-0.025em] text-[#141A16] sm:text-[32px]">
                Your counter.
                <br />
                Your way to get paid.
              </h3>
              <p className="max-w-md text-[14px] leading-6 text-[#5B5043]">
                Enter an invoice in Naira on a built-in POS keypad. Accept USDC, SOL, or SKR with
                automatic on-chain verification, spoken Owoda SoundBox voice alerts, and 1-tap CSV
                statement export.
              </p>
            </div>

            {/* Tilted receipt invoice visual */}
            <div className="relative my-10 flex justify-center">
              <div className="receipt-zigzag w-full max-w-[320px] rotate-2 rounded-t-2xl bg-white px-6 pb-8 pt-6 shadow-[0_20px_45px_-20px_rgba(20,26,22,0.2)] transition-transform duration-300 group-hover:rotate-1">
                <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-[#59645D]">
                  COUNTER INVOICE · SOLANA PAY
                </p>
                <div className="tabular mt-2 flex items-baseline">
                  <span className="mr-0.5 text-xl font-medium text-[#141A16]/70">₦</span>
                  <span className="text-4xl font-semibold tracking-tight text-[#141A16]">
                    25,000
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-lg border border-[#E8EAE4] bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-medium text-[#141A16]">
                    USDC
                  </span>
                  <span className="rounded-lg border border-[#E8EAE4] bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-medium text-[#141A16]">
                    SOL
                  </span>
                  <span className="rounded-lg border border-[#E8EAE4] bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-medium text-[#141A16]">
                    SKR
                  </span>
                </div>

                <div className="mt-5 flex items-center justify-between text-[11px] text-[#59645D]">
                  <span className="font-medium text-[#141A16]">Owoda POS</span>
                  <span className="tabular">18.46 USDC</span>
                </div>
              </div>

              <div className="absolute -bottom-1 right-2 -rotate-2 rounded-xl border border-[#E8EAE4] bg-white px-4 py-2.5 text-xs font-medium text-[#0E5E45] shadow-[0_12px_28px_-12px_rgba(20,26,22,0.2)] transition-transform duration-300 group-hover:translate-x-1 sm:right-6">
                ✓ Payment received
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#DBCBB8] pt-5 text-xs font-medium text-[#0E5E45]">
              <span>Receipt-time ₦ vs live holding value</span>
              <Link href="/#how-it-works" className="hover:underline">
                See checkout flow →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Illustrated Everyday Feature Grid */}
      <section id="everyday" className="mx-auto max-w-7xl px-6 py-12 sm:px-10 lg:px-14">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {/* Card 1: Owoda Save (SafeLock & Target Save) */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex h-40 flex-col justify-center gap-2 rounded-2xl bg-[#E3EAE5] px-5">
                <div className="self-end rounded-xl bg-white px-3.5 py-2 text-xs text-[#141A16] shadow-xs">
                  SafeLock · House Rent (90d)
                </div>
                <div className="self-start rounded-xl bg-white px-3.5 py-2 text-xs font-medium text-[#0E5E45] shadow-xs">
                  ✓ On-chain PDA · Self-custody
                </div>
              </div>
              <h3 className="mt-4 text-[17px] font-semibold tracking-tight text-[#141A16]">
                Save in crypto, track in ₦.
              </h3>
              <p className="mt-1.5 text-[13px] leading-6 text-[#59645D]">
                Lock SOL in non-custodial Anchor SafeLock vaults or build flexible Target Save goals
                with weekly reminders and live FX tracking.
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-[#E8EAE4] pt-3.5 text-xs font-medium text-[#0E5E45]">
              <span>SafeLock PDA &amp; Target Save</span>
              <span>→</span>
            </div>
          </div>

          {/* Card 2: FX Shield & Tokenized Stocks/Gold */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex h-40 items-center justify-center gap-3 rounded-2xl bg-[#EDE1D1] px-5">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-xs font-semibold text-[#7A6A58] shadow-xs">
                  GOLD
                </span>
                <span className="text-sm text-[#59645D]">→</span>
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-base font-semibold text-[#141A16] shadow-xs">
                  ₦
                </span>
              </div>
              <h3 className="mt-4 text-[17px] font-semibold tracking-tight text-[#141A16]">
                FX Shield, Stocks &amp; Gold.
              </h3>
              <p className="mt-1.5 text-[13px] leading-6 text-[#59645D]">
                Compare 30D, 90D, and 1Y historical NGN data for USDC, Gold (XAUT), and SOL, plus
                browse tokenized US stocks and ETFs in ₦.
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-[#E8EAE4] pt-3.5 text-xs font-medium text-[#0E5E45]">
              <span>CoinGecko FX Shield &amp; RWAs</span>
              <span>→</span>
            </div>
          </div>

          {/* Card 3: Whale Holders & Buy/Sell Tape */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex h-40 items-center justify-center rounded-2xl bg-[#E3EAE5] px-5">
                <div className="w-full max-w-[205px] space-y-2 rounded-xl bg-white p-3.5 shadow-xs">
                  <div className="flex justify-between text-[10px] font-medium">
                    <span className="text-[#0E5E45]">64% Buys</span>
                    <span className="text-[#B91C1C]">36% Sells</span>
                  </div>
                  <div className="flex h-1.5 overflow-hidden rounded-full bg-[#FEE2E2]">
                    <div className="w-2/3 bg-[#0E5E45]" />
                  </div>
                  <p className="text-[10px] text-[#59645D]">Top 10 holders · 18.4% supply</p>
                </div>
              </div>
              <h3 className="mt-4 text-[17px] font-semibold tracking-tight text-[#141A16]">
                Whales &amp; live tape.
              </h3>
              <p className="mt-1.5 text-[13px] leading-6 text-[#59645D]">
                Inspect the top 10 holders and recent DEX buy vs. sell pressure in ₦ before buying
                or accepting any token.
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-[#E8EAE4] pt-3.5 text-xs font-medium text-[#0E5E45]">
              <span>Deep token audit</span>
              <span>→</span>
            </div>
          </div>

          {/* Card 4: Price Watch Alerts */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex h-40 items-center justify-center rounded-2xl bg-[#EDE1D1] px-5">
                <div className="-rotate-2 rounded-xl bg-white px-4 py-3 text-left shadow-xs">
                  <p className="text-[10px] font-medium uppercase tracking-wider text-[#59645D]">
                    PRICE WATCH
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#141A16]">SOL dipped below ₦85,000</p>
                  <p className="text-[10px] text-[#0E5E45]">Push alert · 30m cooldown</p>
                </div>
              </div>
              <h3 className="mt-4 text-[17px] font-semibold tracking-tight text-[#141A16]">
                Alerts that arrive.
              </h3>
              <p className="mt-1.5 text-[13px] leading-6 text-[#59645D]">
                Set Naira price targets, 24h swings, or pool liquidity drop guards that notify your
                Android phone cleanly.
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-[#E8EAE4] pt-3.5 text-xs font-medium text-[#0E5E45]">
              <span>Price Watch rules</span>
              <span>→</span>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Stacked Showcase Cards Band */}
      <StackedShowcase />

      {/* How a payment works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-6 py-14 sm:px-10 lg:px-14">
        <div className="max-w-2xl space-y-2">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#0E5E45]">
            03 / END-TO-END FLOW
          </p>
          <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#141A16] sm:text-[34px] sm:leading-[1.15]">
            How a counter payment happens in four steps.
          </h2>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              step: '01',
              title: 'Merchant enters ₦',
              desc: 'The seller keys in the Naira total on Owoda POS and chooses an accepted token such as USDC, SOL, or SKR.',
            },
            {
              step: '02',
              title: 'QR locks live rate',
              desc: 'Owoda quotes the exact token amount via CoinGecko and generates an expiring Solana Pay QR with a unique reference.',
            },
            {
              step: '03',
              title: 'Buyer scans & signs',
              desc: 'The buyer scans with Owoda, sees the merchant name and CoinGecko safety check, and approves inside their own wallet.',
            },
            {
              step: '04',
              title: 'Verified receipt',
              desc: 'Owoda verifies the confirmed Solana transaction on-chain, updates both Activity ledgers in ₦, and issues receipts.',
            },
          ].map((s) => (
            <div key={s.step} className="rounded-2xl border border-[#E8EAE4] bg-white p-6">
              <p className="tabular text-xs font-medium text-[#0E5E45]">{s.step}</p>
              <h3 className="mt-3 text-[15px] font-medium text-[#141A16]">{s.title}</h3>
              <p className="mt-2 text-[13px] leading-6 text-[#59645D]">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CoinGecko & Solana Mobile */}
      <section id="coingecko" className="border-t border-[#E8EAE4] bg-white">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:px-10 sm:py-20 lg:px-14">
          <div className="grid gap-14 lg:grid-cols-2">
            <div className="space-y-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#0E5E45]">
                Powered by CoinGecko API
              </p>
              <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#141A16] sm:text-[28px]">
                Twelve+ endpoints driving real decisions, not decoration.
              </h2>
              <p className="text-sm leading-6 text-[#59645D]">
                Every price, safety audit, RWA stock/gold feed, trade tape, chart, and alert in
                Owoda is proxied through our Render backend—so API keys never ship inside the APK.
              </p>

              <ul className="divide-y divide-[#E8EAE4] border-y border-[#E8EAE4] text-sm">
                <li className="py-3.5 text-[#59645D]">
                  <span className="font-medium text-[#141A16]">Naira pricing &amp; ₦ Calc:</span>{' '}
                  Live NGN &amp; USD conversion for major coins, 51M+ SPL tokens, and Gold.
                </li>
                <li className="py-3.5 text-[#59645D]">
                  <span className="font-medium text-[#141A16]">Wallet PnL &amp; Activity:</span>{' '}
                  Solana holdings, transfers, and realized/unrealized PnL valued in ₦.
                </li>
                <li className="py-3.5 text-[#59645D]">
                  <span className="font-medium text-[#141A16]">Safety, Whales &amp; Tape:</span> GT
                  verification, mint/freeze authority, top 10 holders, and live DEX buy/sell trades.
                </li>
                <li className="py-3.5 text-[#59645D]">
                  <span className="font-medium text-[#141A16]">RWAs, FX Shield &amp; Watch:</span>{' '}
                  Historical 30D/90D/1Y NGN market charts, tokenized US stocks/ETFs/Gold in ₦,
                  OHLCV charts, and push alerts.
                </li>
              </ul>
            </div>

            <div id="solana-mobile" className="space-y-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#0E5E45]">
                Built for Android &amp; Seeker
              </p>
              <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#141A16] sm:text-[28px]">
                Native mobile software ready for Devnet and Mainnet.
              </h2>
              <p className="text-sm leading-6 text-[#59645D]">
                Scaffolded from the official Solana Mobile expo-kit-wallet stack—not a wrapped
                website. Test free on Devnet with Fake Wallet or run live Mainnet transfers with
                Phantom, Solflare, or Seed Vault.
              </p>

              <ul className="divide-y divide-[#E8EAE4] border-y border-[#E8EAE4] text-sm">
                <li className="py-3.5 text-[#59645D]">
                  <span className="font-medium text-[#141A16]">Guided 4-step onboarding:</span>{' '}
                  Choose Buyer or Merchant on launch, or browse live Naira markets before
                  connecting.
                </li>
                <li className="py-3.5 text-[#59645D]">
                  <span className="font-medium text-[#141A16]">Mobile Wallet Adapter:</span>{' '}
                  Non-custodial SOL and SPL transfers for both POS QR checkout and P2P Send in ₦.
                </li>
                <li className="py-3.5 text-[#59645D]">
                  <span className="font-medium text-[#141A16]">Seeker SGT &amp; .skr:</span>{' '}
                  Server-verified Sign-in-with-Solana Token-2022 SGT checks, live .skr resolution,
                  and SKR support.
                </li>
                <li className="py-3.5 text-[#59645D]">
                  <span className="font-medium text-[#141A16]">Phone hardware &amp; SafeLock:</span>{' '}
                  On-chain Anchor SafeLock PDA program on Devnet, camera QR scanner, SoundBox spoken
                  payment alerts, privacy eye toggle, and CSV receipts.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Honest current status & roadmap */}
      <section className="mx-auto max-w-7xl px-6 py-16 sm:px-10 sm:py-20 lg:px-14">
        <div className="rounded-[28px] border border-[#E8EAE4] bg-white p-8 sm:p-12">
          <div className="max-w-2xl space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#0E5E45]">
              Where Owoda is today
            </p>
            <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#141A16] sm:text-[30px]">
              Live on Solana today. Regulated bank payouts next.
            </h2>
            <p className="text-sm leading-6 text-[#59645D]">
              We separate indicative CoinGecko market valuations from executable bank payout quotes
              and never pretend a devnet test is real Naira in a bank account.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <div className="border-t-2 border-[#0E5E45] pt-4">
              <p className="text-xs font-medium text-[#0E5E45]">Available now (v1.1)</p>
              <p className="mt-1.5 text-sm font-medium text-[#141A16]">
                Spending, Save, SoundBox POS &amp; RWAs
              </p>
              <p className="mt-1 text-xs leading-5 text-[#59645D]">
                Native Android app (Devnet &amp; Mainnet), Owoda Save (on-chain Anchor SafeLock +
                Target Save), SoundBox voice POS, Split Bill, Saved Beneficiaries, Privacy Toggle,
                FX Shield, CSV export, Stocks &amp; Gold RWAs, and Price Watch.
              </p>
            </div>

            <div className="border-t-2 border-[#E8EAE4] pt-4">
              <p className="text-xs font-medium text-[#59645D]">Phase 2</p>
              <p className="mt-1.5 text-sm font-medium text-[#141A16]">
                Licensed Naira Bank Settlement
              </p>
              <p className="mt-1 text-xs leading-5 text-[#59645D]">
                Direct USDC-to-NGN bank payouts through approved Nigerian fiat partners (starting
                with Yellow Card onboarding), with explicit quotes and KYC compliance.
              </p>
            </div>

            <div className="border-t-2 border-[#E8EAE4] pt-4">
              <p className="text-xs font-medium text-[#59645D]">Phase 3</p>
              <p className="mt-1.5 text-sm font-medium text-[#141A16]">
                Pay With Any Token &amp; dApp Store
              </p>
              <p className="mt-1 text-xs leading-5 text-[#59645D]">
                Jupiter-routed checkout so buyers spend any supported token while merchants receive
                USDC, plus Solana dApp Store publication across Nigeria.
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#E8EAE4] pt-6">
            <p className="text-sm font-medium text-[#141A16]">
              Want to try Owoda on Android or inspect the code?
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href={APK_RELEASE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg bg-[#0E5E45] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#0A4B37]"
              >
                Download Android APK →
              </a>
              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-[#E8EAE4] bg-[#FAF9F6] px-5 py-2.5 text-xs font-medium text-[#141A16] transition-colors hover:bg-[#F3F3EF]"
              >
                View GitHub Repo
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
