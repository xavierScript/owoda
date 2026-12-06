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
              Owoda is a native Android app built for Nigeria. See what your Solana assets are
              worth in Naira, check token safety before paying, accept counter payments by QR code,
              and track real sales without crypto guesswork.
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

            <div className="grid max-w-lg grid-cols-3 gap-6 border-t border-[#E8EAE4] pt-6 text-xs">
              <div>
                <p className="font-medium text-[#141A16]">Non-custodial</p>
                <p className="mt-0.5 text-[#59645D]">Mobile Wallet Adapter</p>
              </div>
              <div>
                <p className="font-medium text-[#141A16]">NGN first</p>
                <p className="mt-0.5 text-[#59645D]">CoinGecko live rates</p>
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
            Hold it, check it, spend it, or collect it at your counter. One connection between
            Solana and the Nigerian Naira.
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
                Check before
                <br />
                you spend.
              </h3>
              <p className="max-w-md text-[14px] leading-6 text-[#4D5A53]">
                Scan any merchant QR or Solana token address. Owoda checks CoinGecko liquidity,
                holder spread, and token authorities before your wallet ever signs.
              </p>
            </div>

            {/* Tilted stacked cards visual */}
            <div className="my-10 flex flex-col items-center">
              <div className="w-full max-w-[300px] -rotate-2 rounded-2xl bg-white px-5 py-4 shadow-[0_14px_34px_-16px_rgba(20,26,22,0.16)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:-rotate-1">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF4EF] text-sm font-medium text-[#0E5E45]">
                    QR
                  </span>
                  <div>
                    <p className="text-sm font-medium text-[#141A16]">Buyer scans QR</p>
                    <p className="text-xs text-[#59645D]">Reviews ₦ value &amp; token safety</p>
                  </div>
                </div>
              </div>

              <div className="z-10 -my-2.5 rounded-full bg-[#0E5E45] px-4 py-1.5 text-[11px] font-medium text-white shadow-sm">
                CoinGecko Safe · 92/100
              </div>

              <div className="w-full max-w-[300px] rotate-2 rounded-2xl bg-white px-5 py-4 shadow-[0_14px_34px_-16px_rgba(20,26,22,0.16)] transition-transform duration-300 group-hover:translate-y-1 group-hover:rotate-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF4EF] text-sm font-medium text-[#0E5E45]">
                      ◎
                    </span>
                    <div>
                      <p className="text-sm font-medium text-[#141A16]">Solana wallet signs</p>
                      <p className="text-xs text-[#59645D]">Settled directly on-chain</p>
                    </div>
                  </div>
                  <span className="text-sm font-medium text-[#0E5E45]">✓</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#CED8D1] pt-5 text-xs font-medium text-[#0E5E45]">
              <span>Non-custodial Mobile Wallet Adapter</span>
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
                automatic on-chain verification and receipt-time Naira accounting.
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

              {/* Overlapping floating confirmation chip */}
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
          {/* Card 1 */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex h-40 flex-col justify-center gap-2 rounded-2xl bg-[#E3EAE5] px-5">
                <div className="self-end rounded-xl bg-white px-3.5 py-2 text-xs text-[#141A16] shadow-xs">
                  Pay ₦15,000 at counter
                </div>
                <div className="self-start rounded-xl bg-white px-3.5 py-2 text-xs font-medium text-[#0E5E45] shadow-xs">
                  ✓ Verified on Solana
                </div>
              </div>
              <h3 className="mt-4 text-[17px] font-semibold tracking-tight text-[#141A16]">
                Scan and pay.
              </h3>
              <p className="mt-1.5 text-[13px] leading-6 text-[#59645D]">
                Point your Android camera at a merchant QR, check the details, and approve in your
                wallet.
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-[#E8EAE4] pt-3.5 text-xs font-medium text-[#0E5E45]">
              <span>Camera QR checkout</span>
              <span>→</span>
            </div>
          </div>

          {/* Card 2 */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex h-40 items-center justify-center gap-3 rounded-2xl bg-[#E3EAE5] px-5">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-sm font-semibold text-[#0E5E45] shadow-xs">
                  SOL
                </span>
                <span className="text-sm text-[#59645D]">→</span>
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-base font-semibold text-[#141A16] shadow-xs">
                  ₦
                </span>
              </div>
              <h3 className="mt-4 text-[17px] font-semibold tracking-tight text-[#141A16]">
                Every coin in Naira.
              </h3>
              <p className="mt-1.5 text-[13px] leading-6 text-[#59645D]">
                Live CoinGecko NGN pricing and PnL across SOL, USDC, SKR, and Solana SPL tokens.
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-[#E8EAE4] pt-3.5 text-xs font-medium text-[#0E5E45]">
              <span>Naira valuations</span>
              <span>→</span>
            </div>
          </div>

          {/* Card 3 */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex h-40 items-center justify-center rounded-2xl bg-[#EDE1D1] px-5">
                <div className="rounded-xl bg-white px-4 py-3 text-left shadow-xs">
                  <p className="text-[10px] font-medium uppercase tracking-wider text-[#59645D]">
                    PRICE WATCH
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#141A16]">SOL dipped below ₦85,000</p>
                  <p className="text-[10px] text-[#0E5E45]">Push alert · Cooldown active</p>
                </div>
              </div>
              <h3 className="mt-4 text-[17px] font-semibold tracking-tight text-[#141A16]">
                Alerts that arrive.
              </h3>
              <p className="mt-1.5 text-[13px] leading-6 text-[#59645D]">
                Track Naira targets, 24h swings, or DEX pool liquidity drops with smart cooldowns.
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-[#E8EAE4] pt-3.5 text-xs font-medium text-[#0E5E45]">
              <span>Price Watch rules</span>
              <span>→</span>
            </div>
          </div>

          {/* Card 4 */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex h-40 items-center justify-center rounded-2xl bg-[#E3EAE5] px-5">
                <div className="-rotate-3 rounded-2xl bg-white px-5 py-3.5 text-center shadow-xs">
                  <p className="text-[9px] font-medium uppercase tracking-wider text-[#59645D]">
                    SEEKER ID
                  </p>
                  <p className="mt-0.5 text-base font-semibold text-[#141A16]">tola.skr</p>
                  <p className="text-[10px] font-medium text-[#0E5E45]">✓ SGT Verified</p>
                </div>
              </div>
              <h3 className="mt-4 text-[17px] font-semibold tracking-tight text-[#141A16]">
                Ready for Seeker.
              </h3>
              <p className="mt-1.5 text-[13px] leading-6 text-[#59645D]">
                Works on any Android phone today, with native .skr names, SKR support, and SGT
                checks.
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-[#E8EAE4] pt-3.5 text-xs font-medium text-[#0E5E45]">
              <span>Solana Mobile native</span>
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
              desc: 'The seller keys in the Naira total on Owoda POS and chooses an accepted token such as USDC or SOL.',
            },
            {
              step: '02',
              title: 'QR locks live rate',
              desc: 'Owoda quotes the exact token amount via CoinGecko and generates an expiring Solana Pay QR with a unique reference.',
            },
            {
              step: '03',
              title: 'Buyer scans & signs',
              desc: 'The buyer scans with Owoda, sees the merchant name and token safety summary, and approves inside their own wallet.',
            },
            {
              step: '04',
              title: 'Verified receipt',
              desc: 'Owoda checks the confirmed Solana transaction on-chain, updates merchant sales in ₦, and issues receipts to both sides.',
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
                Market data that drives real decisions, not decoration.
              </h2>
              <p className="text-sm leading-6 text-[#59645D]">
                Every price, safety check, chart, and alert in Owoda is fetched through our server
                proxy using CoinGecko Analyst data—so API keys never ship inside the Android APK.
              </p>

              <ul className="divide-y divide-[#E8EAE4] border-y border-[#E8EAE4] text-sm">
                <li className="py-3.5 text-[#59645D]">
                  <span className="font-medium text-[#141A16]">Naira pricing:</span> Live NGN &amp;
                  USD conversion for major assets and on-chain Solana tokens.
                </li>
                <li className="py-3.5 text-[#59645D]">
                  <span className="font-medium text-[#141A16]">Wallet intelligence:</span> Solana
                  holdings, transfers, and realized/unrealized PnL in ₦.
                </li>
                <li className="py-3.5 text-[#59645D]">
                  <span className="font-medium text-[#141A16]">Token safety checks:</span> GT
                  verification, GT score, mint/freeze authority, top-10 holders, and DEX pool depth.
                </li>
                <li className="py-3.5 text-[#59645D]">
                  <span className="font-medium text-[#141A16]">Discovery &amp; Price Watch:</span>{' '}
                  Trending Solana pools, Megafilter search, OHLCV charts in ₦, and alert checks.
                </li>
              </ul>
            </div>

            <div id="solana-mobile" className="space-y-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#0E5E45]">
                Built for Android &amp; Seeker
              </p>
              <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#141A16] sm:text-[28px]">
                Native mobile software from the ground up.
              </h2>
              <p className="text-sm leading-6 text-[#59645D]">
                Owoda is built on the official Solana Mobile React Native &amp; Solana Kit stack—not
                a wrapped website. It works on any Android phone today and supports Seeker features
                natively.
              </p>

              <ul className="divide-y divide-[#E8EAE4] border-y border-[#E8EAE4] text-sm">
                <li className="py-3.5 text-[#59645D]">
                  <span className="font-medium text-[#141A16]">Mobile Wallet Adapter:</span>{' '}
                  Connect, sign in, and approve SOL or SPL token transfers in your own wallet.
                </li>
                <li className="py-3.5 text-[#59645D]">
                  <span className="font-medium text-[#141A16]">Seeker Genesis Token (SGT):</span>{' '}
                  Server-verified Sign-in-with-Solana + Token-2022 check awards a Verified Seeker
                  badge.
                </li>
                <li className="py-3.5 text-[#59645D]">
                  <span className="font-medium text-[#141A16]">.skr domains &amp; SKR token:</span>{' '}
                  Displays primary .skr names, resolves payment domains live, and supports SKR
                  natively.
                </li>
                <li className="py-3.5 text-[#59645D]">
                  <span className="font-medium text-[#141A16]">Phone hardware:</span> Native camera
                  QR scanner, haptic POS keypad feedback, push alerts, and Android share receipts.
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
              Live on-chain today. Regulated bank payouts next.
            </h2>
            <p className="text-sm leading-6 text-[#59645D]">
              We separate indicative CoinGecko market valuations from executable bank payout quotes
              and never pretend a devnet test is real Naira in a bank account.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <div className="border-t-2 border-[#0E5E45] pt-4">
              <p className="text-xs font-medium text-[#0E5E45]">Available now (v1)</p>
              <p className="mt-1.5 text-sm font-medium text-[#141A16]">
                Spending, POS &amp; Market Intelligence
              </p>
              <p className="mt-1 text-xs leading-5 text-[#59645D]">
                Native Android app, MWA wallet flows, live CoinGecko Naira portfolio &amp; PnL,
                merchant QR invoices, on-chain verification, token safety guard, and Price Watch.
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
