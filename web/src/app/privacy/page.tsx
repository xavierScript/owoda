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
            Owoda is self-custody software. We never ask for, see, transmit, or store your wallet
            seed phrase or private keys. Every transaction is approved strictly inside your own
            wallet app.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[#141A16]">2. Data we store to run the app</h2>
          <p>When you connect a wallet and use Owoda, our server stores only what is needed:</p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>Your public Solana wallet address and chosen Personal/Merchant mode.</li>
            <li>Optional shop name and category that you enter for customer receipts.</li>
            <li>Invoices, verified transfer receipts, and Naira valuation snapshots.</li>
            <li>Target Save goal names, target amounts, and verified deposit records (which you can delete anytime).</li>
            <li>Price alert rules you create and your optional Android push notification token.</li>
            <li>Seeker ownership verification status if you choose to verify for 0% merchant POS fees.</li>
          </ul>
          <p className="pt-1 text-sm">
            Your saved beneficiary nicknames, balance-hiding preference, and SoundBox toggle stay
            strictly on your phone and are never uploaded to our server.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[#141A16]">
            3. Camera, speech &amp; notifications
          </h2>
          <p>
            Camera access is used solely on your phone to scan payment QR codes and token addresses;
            camera frames are never uploaded or stored. Owoda SoundBox uses your phone&apos;s
            built-in text-to-speech to announce incoming payments—we never record microphone audio.
            Notifications are optional and used only for price alerts, confirmed payments, and your
            chosen weekly savings reminders.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[#141A16]">4. Third-party data providers</h2>
          <p>
            Owoda reads public blockchain activity on Solana to verify payments and uses CoinGecko
            through our backend server for live Naira prices, historical FX comparisons, and token
            safety checks. We never sell user data to advertisers.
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
