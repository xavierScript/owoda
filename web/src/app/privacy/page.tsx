import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Privacy Policy — Owoda',
  description: 'Plain-language privacy policy for the Owoda Android app and API.',
}

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-4xl px-6 py-14 sm:px-10 sm:py-20 lg:px-14">
      <div className="space-y-3 border-b border-[#E8EAE4] pb-8">
        <p className="text-xs font-medium uppercase tracking-wider text-[#0E5E45]">Privacy Policy</p>
        <h1 className="text-3xl font-semibold tracking-[-0.025em] text-[#141A16]">
          What Owoda stores—and what it never touches.
        </h1>
        <p className="text-xs text-[#59645D]">Last updated: December 2026</p>
      </div>

      <div className="mt-8 space-y-8 text-[15px] leading-7 text-[#59645D]">
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[#141A16]">1. Private keys &amp; custody</h2>
          <p>
            Owoda is non-custodial software. We never ask for, receive, transmit, or store your
            wallet seed phrase or private keys. All signing takes place strictly inside your chosen
            Solana wallet app via Mobile Wallet Adapter.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[#141A16]">2. Data we store to run the app</h2>
          <p>When you connect a wallet and use Owoda, our backend stores only what is needed:</p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>Your public Solana wallet address and chosen Buyer/Merchant mode.</li>
            <li>Optional merchant business name and category that you enter for receipts.</li>
            <li>Invoices, verified public Solana transaction signatures, and Naira valuation snapshots.</li>
            <li>Price Watch alert rules you create and your optional Android push notification token.</li>
            <li>Seeker Genesis Token (SGT) verification status if you choose to verify via Sign-in-with-Solana.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[#141A16]">
            3. Camera &amp; notification permissions
          </h2>
          <p>
            Android camera access is used exclusively on-device to scan merchant QR codes and Solana
            token addresses. Camera frames are never uploaded or stored. Notification permission is
            optional and used only for Price Watch alerts and confirmed payment notifications.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[#141A16]">4. Third-party services</h2>
          <p>
            Owoda queries Solana RPC nodes to read public chain state and verify transactions, and
            queries CoinGecko API through our backend proxy for market prices, token safety checks,
            and public wallet analytics. We do not sell user data to advertisers.
          </p>
        </section>

        <div className="border-t border-[#E8EAE4] pt-6">
          <Link href="/" className="text-xs font-medium text-[#0E5E45] hover:underline">
            ← Back to Owoda
          </Link>
        </div>
      </div>
    </article>
  )
}
