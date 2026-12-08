import type { Metadata } from 'next'
import Link from 'next/link'
import { SAFELOCK_EXPLORER_URL } from '@/lib/links'

export const metadata: Metadata = {
  title: 'About Owoda',
  description:
    'The story behind Owoda, why Nigerian crypto users and merchants need Naira-first tools, and how we keep your money strictly in your own wallet.',
}

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-4xl px-6 py-14 sm:px-10 sm:py-20 lg:px-14">
      <div className="space-y-4 border-b border-[#E8EAE4] pb-10">
        <p className="text-xs font-medium uppercase tracking-wider text-[#0E5E45]">About Owoda</p>
        <h1 className="text-3xl font-semibold leading-tight tracking-[-0.025em] text-[#141A16] sm:text-4xl">
          Built for how people across Nigeria actually save, check, and spend crypto.
        </h1>
        <p className="text-base leading-7 text-[#59645D]">
          Most crypto apps are built for traders staring at dollar charts. Owoda is built for
          everyday financial clarity across Nigeria—connecting what you hold in your wallet with
          what everyday life costs in Naira.
        </p>
      </div>

      <div className="mt-10 space-y-10 text-[15px] leading-7 text-[#59645D]">
        <section className="space-y-3">
          <h2 className="text-lg font-semibold tracking-tight text-[#141A16]">Why the name Owoda?</h2>
          <p>
            In Nigeria, <span className="font-medium text-[#141A16]">owo</span> means money in
            Yoruba, and <span className="font-medium text-[#141A16]">owoda</span> is a familiar
            word in everyday Nigerian commerce—the practical, daily reality of paying and
            collecting across markets, shops, restaurants, and services. We chose the name because
            digital money tools in Nigeria shouldn&apos;t feel abstract or foreign; they should feel
            grounded in real local life.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold tracking-tight text-[#141A16]">
            One app for spending, saving, and getting paid
          </h2>
          <p>
            People don&apos;t fit neatly into &ldquo;buyer&rdquo; or &ldquo;merchant.&rdquo; The
            same person who splits dinner with friends or puts rent money into SafeLock might
            invoice a client or take payments at their shop later that evening. Owoda brings
            personal spending, Owoda Save (SafeLock &amp; Target Save), and a voice-confirmed
            SoundBox POS together in one Android app.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold tracking-tight text-[#141A16]">
            Your wallet, your keys—always
          </h2>
          <p>
            Owoda never asks for your seed phrase, never stores private keys, and never pools
            customer funds in a company account. Whether you are paying a shop QR code, splitting a
            bill, or locking funds in SafeLock, you approve every action directly inside your own
            wallet app.
          </p>
          <p>
            For shop owners, Owoda never relies on payment screenshots—it independently checks the
            confirmed transaction on Solana before marking an invoice paid and announcing it out
            loud via SoundBox.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold tracking-tight text-[#141A16]">
            Simple, honest fees &amp; responsible rollout
          </h2>
          <p>
            Personal transfers, bill splits, savings tools, safety checks, and market insights are
            completely free. Merchant POS settlements carry a tiny{' '}
            <span className="font-medium text-[#141A16]">0.25% fee capped at ₦500</span>—and{' '}
            <span className="font-medium text-[#141A16]">0% for verified Seeker merchants</span>.
          </p>
          <p>
            We also keep market valuations clearly separate from regulated bank payouts. Our
            initial Mainnet release is designed to ship immediately with all native-transfer and
            market features—keeping timed SafeLock vaults paused on Mainnet until independent
            smart-contract audits, immutable deployment, and self-custody compliance reviews are
            complete.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold tracking-tight text-[#141A16]">
            Under the hood (for builders &amp; reviewers)
          </h2>
          <div className="divide-y divide-[#E8EAE4] rounded-2xl border border-[#E8EAE4] bg-white">
            {[
              {
                label: 'Android App',
                value:
                  'Native Android app built on Solana Mobile Wallet Adapter and @solana/kit, with on-device QR scanning, spoken SoundBox alerts, 7-day Merchant Sales Analytics, balance privacy, and weekly savings reminders.',
              },
              {
                label: 'Savings Vaults',
                value:
                  'Target Save uses native Solana transfers with live Naira goal tracking. SafeLock uses a modular non-custodial time-locked Anchor program deployed and verified on Devnet pending Mainnet audit.',
              },
              {
                label: 'Market Data',
                value:
                  'Data provided by CoinGecko via our secure server proxy (zero API keys in the APK)—driving live Naira rates, historical Naira FX Shield comparisons, US stocks & gold in ₦, token safety audits, and Price Watch alerts.',
              },
              {
                label: 'Seeker & Testing',
                value:
                  'Tested end-to-end on standard Android hardware + Solana Mobile Fake Wallet. Live SKR pricing, live mainnet .skr username resolution, and the server-side SIWS + Token-2022 SGT check run live on our backend, ready for any Seeker device to unlock 0% merchant POS fees in one tap.',
              },
            ].map((row) => (
              <div key={row.label} className="grid gap-1 px-5 py-4 sm:grid-cols-4 sm:gap-4">
                <span className="text-xs font-medium text-[#141A16]">{row.label}</span>
                <span className="text-xs leading-5 text-[#59645D] sm:col-span-3">{row.value}</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-[#59645D]">
            Verify the live Devnet SafeLock program on{' '}
            <a
              href={SAFELOCK_EXPLORER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#0E5E45] hover:underline"
            >
              Solana Explorer ↗
            </a>
            .
          </p>
        </section>

        <div className="flex items-center justify-between border-t border-[#E8EAE4] pt-8">
          <Link href="/" className="text-xs font-medium text-[#0E5E45] hover:underline">
            ← Back to Owoda overview
          </Link>
          <Link href="/privacy" className="text-xs font-medium text-[#59645D] hover:text-[#141A16]">
            Read Privacy Policy →
          </Link>
        </div>
      </div>
    </article>
  )
}
