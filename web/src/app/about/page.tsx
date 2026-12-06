import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'About Owoda — Naira-First Solana Spending & Merchant POS',
  description:
    'The story behind Owoda, why Nigerian crypto users and merchants need Naira-first tools, and how our non-custodial architecture works.',
}

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-4xl px-6 py-14 sm:px-10 sm:py-20 lg:px-14">
      <div className="space-y-4 border-b border-[#E8EAE4] pb-10">
        <p className="text-xs font-medium uppercase tracking-wider text-[#0E5E45]">About Owoda</p>
        <h1 className="text-3xl font-semibold leading-tight tracking-[-0.025em] text-[#141A16] sm:text-4xl">
          Built for how people across Nigeria actually hold, check, and spend crypto.
        </h1>
        <p className="text-base leading-7 text-[#59645D]">
          Most crypto apps are built for traders staring at dollar charts. Owoda is built for
          everyday financial clarity across Nigeria—connecting what you hold on Solana with what
          things cost in Naira.
        </p>
      </div>

      <div className="mt-10 space-y-10 text-[15px] leading-7 text-[#59645D]">
        <section className="space-y-3">
          <h2 className="text-lg font-semibold tracking-tight text-[#141A16]">Why the name Owoda?</h2>
          <p>
            In Nigeria, <span className="font-medium text-[#141A16]">owo</span> means money in
            Yoruba, and <span className="font-medium text-[#141A16]">owoda</span> is a familiar
            word in everyday Nigerian street commerce—the practical, daily reality of paying and
            collecting across markets, shops, restaurants, and services. We chose the name because
            crypto tools in Nigeria shouldn&apos;t feel abstract or foreign; they should feel
            grounded in real local transactions.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold tracking-tight text-[#141A16]">
            One account for both sides of the counter
          </h2>
          <p>
            People don&apos;t fit neatly into &ldquo;consumer&rdquo; or &ldquo;merchant.&rdquo; The
            same person who pays for lunch in the afternoon might invoice a design client or sell
            products from their shop in the evening. Owoda puts Buyer mode and Merchant POS mode
            inside one Android app, backed by the same wallet connection.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold tracking-tight text-[#141A16]">
            Non-custodial by design
          </h2>
          <p>
            Owoda never asks for your seed phrase, never stores private keys, and never pools
            customer funds in an internal account. When a buyer pays a merchant QR code, Owoda
            builds a transparent Solana transaction and hands it to the user&apos;s own wallet via
            Solana Mobile Wallet Adapter. Funds move directly from buyer to merchant on-chain.
          </p>
          <p>
            Every payment invoice uses a unique Solana Pay reference public key and expiry window.
            Owoda never marks an invoice paid based on a screenshot—the backend independently
            verifies the confirmed transaction signature, recipient address, token mint, and amount on
            Solana first.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold tracking-tight text-[#141A16]">
            Market valuation is not the same as a bank payout quote
          </h2>
          <p>
            We treat this distinction seriously. CoinGecko provides live indicative Naira valuations
            so buyers and merchants know what an asset or sale is worth right now. When fiat
            off-ramping is added in Phase 2 through licensed Nigerian payout partners, any bank
            withdrawal will always show the partner&apos;s exact executable rate, fee, and payout
            amount separately before confirmation.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold tracking-tight text-[#141A16]">
            How the technology fits together
          </h2>
          <div className="divide-y divide-[#E8EAE4] rounded-2xl border border-[#E8EAE4] bg-white">
            {[
              {
                label: 'Android App',
                value:
                  'Native React Native / Expo app scaffolded from the official Solana Mobile expo-kit-wallet template using @solana/kit and Mobile Wallet Adapter across both Devnet and Mainnet.',
              },
              {
                label: 'Backend Proxy',
                value:
                  'TypeScript Fastify API with PostgreSQL storing merchant invoices, direct P2P transfer receipts, unified activity records, and Price Watch rules. All CoinGecko keys stay strictly on the server.',
              },
              {
                label: 'Market Intelligence',
                value:
                  'CoinGecko Analyst API powers live NGN/USD rates, Solana wallet balances & PnL, tokenized US stocks/ETFs/Gold (RWAs), token security audits, top 10 whale holders, live DEX buy/sell trade tape, OHLCV charts, and Price Watch checks.',
              },
              {
                label: 'Seeker Ecosystem',
                value:
                  'Supports server-verified Seeker Genesis Token (SGT) ownership via Sign-in-with-Solana, live .skr domain resolution, and native SKR token support.',
              },
            ].map((row) => (
              <div key={row.label} className="grid gap-1 px-5 py-4 sm:grid-cols-4 sm:gap-4">
                <span className="text-xs font-medium text-[#141A16]">{row.label}</span>
                <span className="text-xs leading-5 text-[#59645D] sm:col-span-3">{row.value}</span>
              </div>
            ))}
          </div>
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
