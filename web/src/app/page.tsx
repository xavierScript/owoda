import Link from 'next/link'
import { FeatureMarquee } from '@/components/feature-marquee'
import { BuyerPhonePreview } from '@/components/phone-previews'
import { StackedShowcase } from '@/components/stacked-showcase'
import { APK_RELEASE_URL, DEMO_VIDEO_URL, GITHUB_REPO_URL } from '@/lib/links'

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
              Owoda is the everyday Android app built for Nigeria. See what your crypto is worth in
              Naira, save with SafeLock &amp; Target Save, split bills with friends, check if a
              token is safe before buying, and run a voice-confirmed shop POS with live sales
              analytics.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={APK_RELEASE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-[#0E5E45] px-5 py-3 text-[13px] font-medium text-white transition-colors hover:bg-[#0A4B37]"
              >
                Download for Android →
              </a>
              <a
                href={DEMO_VIDEO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-[#E8EAE4] bg-white px-5 py-3 text-[13px] font-medium text-[#141A16] transition-colors hover:bg-[#F3F3EF]"
              >
                Watch 2:13 Demo
              </a>
              <Link
                href="/about"
                className="px-2 py-3 text-[13px] font-medium text-[#59645D] transition-colors hover:text-[#141A16]"
              >
                How Owoda works →
              </Link>
            </div>

            <div className="grid max-w-xl grid-cols-3 gap-6 border-t border-[#E8EAE4] pt-6 text-xs">
              <div>
                <p className="font-medium text-[#141A16]">Your wallet, always</p>
                <p className="mt-0.5 text-[#59645D]">No middleman holds your money</p>
              </div>
              <div>
                <p className="font-medium text-[#141A16]">Simple, fair fees</p>
                <p className="mt-0.5 text-[#59645D]">Free P2P &amp; Save · 0.25% POS</p>
              </div>
              <div>
                <p className="font-medium text-[#141A16]">Personal &amp; Business</p>
                <p className="mt-0.5 text-[#59645D]">Switch modes in one tap</p>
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
      <section id="modes" className="mx-auto max-w-7xl scroll-mt-20 px-6 pb-10 pt-16 sm:px-10 sm:pt-20 lg:px-14">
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
            Get started in under a minute. Browse live Naira prices right away, hide your balance
            in public with one tap, and switch smoothly between personal spending and your shop POS
            anytime.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {/* Left Card — Soft Sage (#E3EAE5) for Buyers */}
          <div className="group flex flex-col justify-between rounded-[28px] bg-[#E3EAE5] p-8 sm:p-10">
            <div className="space-y-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#4E5E55]">
                01 / FOR EVERYDAY SPENDING &amp; SAVING
              </p>
              <h3 className="text-2xl font-semibold leading-tight tracking-[-0.025em] text-[#141A16] sm:text-[32px]">
                Spend, split, and save
                <br />
                without dollar math.
              </h3>
              <p className="max-w-md text-[14px] leading-6 text-[#4D5A53]">
                Send Naira amounts to saved contacts or .skr names, split group bills on WhatsApp,
                lock rent savings in SafeLock, and check token safety before you ever approve a
                payment.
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
                    <p className="text-sm font-medium text-[#141A16]">Send ₦10,000 or split a bill</p>
                    <p className="text-xs text-[#59645D]">Zero transfer fee · Instant Naira quote</p>
                  </div>
                </div>
              </div>

              <div className="z-10 -my-2.5 rounded-full bg-[#0E5E45] px-4 py-1.5 text-[11px] font-medium text-white shadow-sm">
                Safety Check · Safe (92/100)
              </div>

              <div className="w-full max-w-[310px] rotate-2 rounded-2xl bg-white px-5 py-4 shadow-[0_14px_34px_-16px_rgba(20,26,22,0.16)] transition-transform duration-300 group-hover:translate-y-1 group-hover:rotate-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF4EF] text-sm font-medium text-[#0E5E45]">
                      ✓
                    </span>
                    <div>
                      <p className="text-sm font-medium text-[#141A16]">Approved in your wallet</p>
                      <p className="text-xs text-[#59645D]">Shareable receipt saved automatically</p>
                    </div>
                  </div>
                  <span className="text-sm font-medium text-[#0E5E45]">Free</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#CED8D1] pt-5 text-xs font-medium text-[#0E5E45]">
              <span>Free P2P transfers, bill splits &amp; savings</span>
              <Link href="/about" className="hover:underline">
                Learn more →
              </Link>
            </div>
          </div>

          {/* Right Card — Warm Sand (#EDE1D1) for Merchants */}
          <div className="group flex flex-col justify-between rounded-[28px] bg-[#EDE1D1] p-8 sm:p-10">
            <div className="space-y-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#66594A]">
                02 / FOR SHOPS &amp; FREELANCERS
              </p>
              <h3 className="text-2xl font-semibold leading-tight tracking-[-0.025em] text-[#141A16] sm:text-[32px]">
                Your counter.
                <br />
                No fake alert anxiety.
              </h3>
              <p className="max-w-md text-[14px] leading-6 text-[#5B5043]">
                Type any Naira amount on a fast counter keypad and show a QR code. Owoda confirms
                payment directly on Solana, announces it out loud via SoundBox, tracks 7-day sales
                analytics &amp; token mix, and exports clean CSV statements.
              </p>
            </div>

            {/* Tilted receipt invoice visual */}
            <div className="relative my-10 flex justify-center">
              <div className="receipt-zigzag w-full max-w-[320px] rotate-2 rounded-t-2xl bg-white px-6 pb-8 pt-6 shadow-[0_20px_45px_-20px_rgba(20,26,22,0.2)] transition-transform duration-300 group-hover:rotate-1">
                <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-[#59645D]">
                  COUNTER INVOICE · OWODA POS
                </p>
                <div className="tabular mt-2 flex items-baseline">
                  <span className="mr-0.5 text-xl font-medium text-[#141A16]/70">₦</span>
                  <span className="text-4xl font-semibold tracking-tight text-[#141A16]">
                    25,000
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-lg border border-[#E8EAE4] bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-medium text-[#141A16]">
                    USDC / SOL
                  </span>
                  <span className="rounded-lg border border-[#E8EAE4] bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-medium text-[#141A16]">
                    7-Day Chart
                  </span>
                  <span className="rounded-lg border border-[#E8EAE4] bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-medium text-[#141A16]">
                    CSV Export
                  </span>
                </div>

                <div className="mt-5 flex items-center justify-between text-[11px] text-[#59645D]">
                  <span className="font-medium text-[#141A16]">Kemi&apos;s Kitchen</span>
                  <span className="tabular">Fee: ₦62.50 (0.25%)</span>
                </div>
              </div>

              <div className="absolute -bottom-1 right-2 -rotate-2 rounded-xl border border-[#E8EAE4] bg-white px-4 py-2.5 text-xs font-medium text-[#0E5E45] shadow-[0_12px_28px_-12px_rgba(20,26,22,0.2)] transition-transform duration-300 group-hover:translate-x-1 sm:right-6">
                🔊 &ldquo;Payment received: ₦25,000!&rdquo;
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#DBCBB8] pt-5 text-xs font-medium text-[#0E5E45]">
              <span>0.25% POS fee (capped ₦500) · 0% for Seeker</span>
              <Link href="/#how-it-works" className="hover:underline">
                See how it works →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Illustrated Everyday Feature Grid */}
      <section id="everyday" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-12 sm:px-10 lg:px-14">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {/* Card 1: Owoda Save */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex h-40 flex-col justify-center gap-2 rounded-2xl bg-[#E3EAE5] px-5">
                <div className="self-end rounded-xl bg-white px-3.5 py-2 text-xs text-[#141A16] shadow-xs">
                  House Rent · Locked 90 days
                </div>
                <div className="self-start rounded-xl bg-white px-3.5 py-2 text-xs font-medium text-[#0E5E45] shadow-xs">
                  ✓ Stays in your own wallet
                </div>
              </div>
              <h3 className="mt-4 text-[17px] font-semibold tracking-tight text-[#141A16]">
                Save with discipline.
              </h3>
              <p className="mt-1.5 text-[13px] leading-6 text-[#59645D]">
                Lock rent or tuition funds in timed SafeLock vaults, or build flexible Target Save
                goals with weekly reminders.
              </p>
            </div>
            <Link
              href="/#inside"
              className="mt-5 flex items-center justify-between border-t border-[#E8EAE4] pt-3.5 text-xs font-medium text-[#0E5E45] hover:underline"
            >
              <span>SafeLock &amp; Target Save</span>
              <span>→</span>
            </Link>
          </div>

          {/* Card 2: FX Shield, Stocks & Gold */}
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
                Compare against Naira.
              </h3>
              <p className="mt-1.5 text-[13px] leading-6 text-[#59645D]">
                Use Naira FX Shield to check 30-day, 90-day, and 1-year history for US Dollars,
                Gold, and US Stocks priced in ₦.
              </p>
            </div>
            <Link
              href="/#inside"
              className="mt-5 flex items-center justify-between border-t border-[#E8EAE4] pt-3.5 text-xs font-medium text-[#0E5E45] hover:underline"
            >
              <span>FX Shield &amp; Markets</span>
              <span>→</span>
            </Link>
          </div>

          {/* Card 3: Token Safety Check */}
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
                Check before you buy.
              </h3>
              <p className="mt-1.5 text-[13px] leading-6 text-[#59645D]">
                Paste or scan any token address to see a plain-English risk score, top holders, and
                real buying vs. selling pressure in ₦.
              </p>
            </div>
            <Link
              href="/#inside"
              className="mt-5 flex items-center justify-between border-t border-[#E8EAE4] pt-3.5 text-xs font-medium text-[#0E5E45] hover:underline"
            >
              <span>Pre-pay Safety Check</span>
              <span>→</span>
            </Link>
          </div>

          {/* Card 4: Split Bills & Saved Contacts */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex h-40 items-center justify-center rounded-2xl bg-[#EDE1D1] px-5">
                <div className="-rotate-2 rounded-xl bg-white px-4 py-3 text-left shadow-xs">
                  <p className="text-[10px] font-medium uppercase tracking-wider text-[#59645D]">
                    SPLIT BILL · 4 FRIENDS
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#141A16]">₦6,000 each · Dinner</p>
                  <p className="text-[10px] text-[#0E5E45]">Share 1 link on WhatsApp</p>
                </div>
              </div>
              <h3 className="mt-4 text-[17px] font-semibold tracking-tight text-[#141A16]">
                Split bills &amp; send again.
              </h3>
              <p className="mt-1.5 text-[13px] leading-6 text-[#59645D]">
                Divide group hangouts between 2 and 12 friends, save frequent contacts with
                nicknames, and send in Naira in seconds.
              </p>
            </div>
            <Link
              href="/#inside"
              className="mt-5 flex items-center justify-between border-t border-[#E8EAE4] pt-3.5 text-xs font-medium text-[#0E5E45] hover:underline"
            >
              <span>Split ₦ &amp; Saved Contacts</span>
              <span>→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Interactive Stacked Showcase Cards Band */}
      <StackedShowcase />

      {/* How a payment works */}
      <section id="how-it-works" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-14 sm:px-10 lg:px-14">
        <div className="max-w-2xl space-y-2">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#0E5E45]">
            03 / HOW IT WORKS
          </p>
          <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#141A16] sm:text-[34px] sm:leading-[1.15]">
            From counter total to confirmed receipt in seconds.
          </h2>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              step: '01',
              title: 'Enter the amount in ₦',
              desc: 'Type the Naira bill on the Owoda POS keypad and pick the currency you want to receive.',
            },
            {
              step: '02',
              title: 'Show a live QR code',
              desc: 'Owoda calculates the exact live rate and locks the quote on a scannable QR code.',
            },
            {
              step: '03',
              title: 'Customer scans & approves',
              desc: 'The buyer sees your shop name, safety check, and exact total, then confirms inside their own wallet.',
            },
            {
              step: '04',
              title: 'Hear it confirmed out loud',
              desc: 'Owoda verifies the payment automatically, announces it via SoundBox, and saves receipts for both sides.',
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

      {/* Transparent Pricing & Built for Trust */}
      <section id="pricing" className="scroll-mt-20 border-t border-[#E8EAE4] bg-white">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:px-10 sm:py-20 lg:px-14">
          <div className="grid gap-14 lg:grid-cols-2">
            <div className="space-y-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#0E5E45]">
                Simple, Honest Pricing
              </p>
              <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#141A16] sm:text-[28px]">
                Free for everyday spending &amp; saving. Fair for businesses.
              </h2>
              <p className="text-sm leading-6 text-[#59645D]">
                No hidden spreads or surprise charges. Personal tools stay free, and shop owners pay
                a fraction of traditional POS terminal fees.
              </p>

              <ul className="divide-y divide-[#E8EAE4] border-y border-[#E8EAE4] text-sm">
                <li className="flex items-center justify-between py-3.5 text-[#59645D]">
                  <span className="font-medium text-[#141A16]">Send ₦ &amp; Split Bills</span>
                  <span className="font-medium text-[#0E5E45]">Free</span>
                </li>
                <li className="flex items-center justify-between py-3.5 text-[#59645D]">
                  <span className="font-medium text-[#141A16]">Owoda Save (SafeLock &amp; Target)</span>
                  <span className="font-medium text-[#0E5E45]">Free</span>
                </li>
                <li className="flex items-center justify-between py-3.5 text-[#59645D]">
                  <span className="font-medium text-[#141A16]">Merchant POS Settlement</span>
                  <span className="tabular font-medium text-[#141A16]">0.25% (max ₦500)</span>
                </li>
                <li className="flex items-center justify-between py-3.5 text-[#59645D]">
                  <span className="font-medium text-[#141A16]">Verified Seeker Merchants</span>
                  <span className="font-medium text-[#0E5E45]">0% POS fee</span>
                </li>
              </ul>
            </div>

            <div id="solana-mobile" className="space-y-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#0E5E45]">
                Built for Trust on Android
              </p>
              <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#141A16] sm:text-[28px]">
                Live CoinGecko data. Non-custodial Solana wallets.
              </h2>
              <p className="text-sm leading-6 text-[#59645D]">
                Owoda never asks for your seed phrase or holds customer deposits. Every transaction
                is approved inside your own Android wallet app, backed by live market data.
              </p>

              <ul className="divide-y divide-[#E8EAE4] border-y border-[#E8EAE4] text-sm">
                <li className="py-3.5 text-[#59645D]">
                  <span className="font-medium text-[#141A16]">Live Naira intelligence:</span>{' '}
                  Powered by CoinGecko for real-time Naira rates, token safety checks, US stocks
                  &amp; gold, FX history, and price alerts.
                </li>
                <li className="py-3.5 text-[#59645D]">
                  <span className="font-medium text-[#141A16]">Privacy in public:</span> Tap the eye
                  icon on Home or Activity to hide every Naira figure when someone is next to you.
                </li>
                <li className="py-3.5 text-[#59645D]">
                  <span className="font-medium text-[#141A16]">Spoken counter alerts &amp; analytics:</span>{' '}
                  Built-in SoundBox announces verified payments out loud, while Sales Analytics
                  tracks 7-day Naira volume, token mix, and net take-home.
                </li>
                <li className="py-3.5 text-[#59645D]">
                  <span className="font-medium text-[#141A16]">Seeker ready:</span> Resolves live
                  .skr usernames and is built to official Solana Mobile SDK spec so verified Seeker
                  merchants pay 0% POS fees.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Honest current status & Coming Soon roadmap */}
      <section id="roadmap" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-16 sm:px-10 sm:py-20 lg:px-14">
        <div className="rounded-[28px] border border-[#E8EAE4] bg-white p-8 sm:p-12">
          <div className="max-w-2xl space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#0E5E45]">
              Where Owoda is today &amp; coming soon
            </p>
            <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#141A16] sm:text-[30px]">
              Ready to ship to Mainnet fast—with SafeLock audited separately.
            </h2>
            <p className="text-sm leading-6 text-[#59645D]">
              We believe in radical honesty: live Naira rates, FX Shield, token safety checks, and
              price alerts run on real market data today, while transactions run on Solana&apos;s
              test network (Devnet). Our first Mainnet release ships without timed SafeLock vaults
              so users get immediate utility while SafeLock undergoes independent audit and
              compliance review.
            </p>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="border-t-2 border-[#0E5E45] pt-4">
              <p className="text-xs font-medium text-[#0E5E45]">Available now (v1.1.1 Preview)</p>
              <p className="mt-1.5 text-sm font-medium text-[#141A16]">
                Full Android App &amp; Sales Analytics
              </p>
              <p className="mt-1 text-xs leading-5 text-[#59645D]">
                Live Naira rates, FX Shield, Stocks &amp; Gold, Token Safety Guard, Price Alerts,
                Balance Privacy, Split Bills, SoundBox POS, 7-day Sales Analytics, CSV export, and
                Devnet SafeLock &amp; Target Save.
              </p>
            </div>

            <div className="border-t-2 border-[#E8EAE4] pt-4">
              <p className="text-xs font-medium text-[#59645D]">Phase 1 · Ship ASAP</p>
              <p className="mt-1.5 text-sm font-medium text-[#141A16]">
                Mainnet Launch (Without SafeLock)
              </p>
              <p className="mt-1 text-xs leading-5 text-[#59645D]">
                Ship immediately on Solana Mainnet &amp; dApp Store with P2P Send ₦, Split Bills,
                Target Save, SoundBox POS, Sales Analytics, and Safety Guard—keeping SafeLock
                paused until audited.
              </p>
            </div>

            <div className="border-t-2 border-[#E8EAE4] pt-4">
              <p className="text-xs font-medium text-[#59645D]">Phase 2 · Audit &amp; Compliance</p>
              <p className="mt-1.5 text-sm font-medium text-[#141A16]">
                Audited, Immutable Mainnet SafeLock
              </p>
              <p className="mt-1 text-xs leading-5 text-[#59645D]">
                Independent smart-contract audit, permanently immutable Mainnet deployment (zero
                admin keys, zero pooled funds, zero promised APY), and clear self-custody
                disclosures.
              </p>
            </div>

            <div className="border-t-2 border-[#E8EAE4] pt-4">
              <p className="text-xs font-medium text-[#59645D]">Phase 3 · Everyday Rails</p>
              <p className="mt-1.5 text-sm font-medium text-[#141A16]">
                Bills, Yellowstone &amp; Naira Payouts
              </p>
              <p className="mt-1 text-xs leading-5 text-[#59645D]">
                Pay Nigerian airtime, data, electricity &amp; cable TV with crypto, Yellowstone gRPC
                instant alerts, tiered KYC with licensed NGN partners (e.g. Yellow Card), and
                pay-with-any-token checkout.
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#E8EAE4] pt-6">
            <p className="text-sm font-medium text-[#141A16]">
              Ready to try Owoda on your Android phone?
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href={APK_RELEASE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg bg-[#0E5E45] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#0A4B37]"
              >
                Download for Android →
              </a>
              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-[#E8EAE4] bg-[#FAF9F6] px-5 py-2.5 text-xs font-medium text-[#141A16] transition-colors hover:bg-[#F3F3EF]"
              >
                View Open Source Code
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
