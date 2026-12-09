import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import './globals.css'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://useowoda.vercel.app'

export const viewport: Viewport = {
  themeColor: '#0E5E45',
  width: 'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: 'Owoda',
  title: {
    default: 'Owoda — Your Crypto. Your Spending. Your Naira.',
    template: '%s | Owoda',
  },
  description:
    'The everyday Android crypto app built for Nigeria. Track balances in Naira, save with SafeLock and Target Save, split bills, check token safety, and run a voice-confirmed QR shop POS with 7-day sales analytics.',
  keywords: [
    'Owoda',
    'Solana Nigeria',
    'Naira crypto wallet',
    'Solana Mobile',
    'Seeker',
    'SafeLock',
    'SoundBox POS',
    'CoinGecko',
  ],
  openGraph: {
    type: 'website',
    siteName: 'Owoda',
    title: 'Owoda — Your Crypto. Your Spending. Your Naira.',
    description:
      'Everyday Android crypto spending, disciplined savings, token safety checks, and voice-confirmed QR shop payments priced in Naira for Nigeria.',
    locale: 'en_NG',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Owoda — Your Crypto. Your Spending. Your Naira.',
    description:
      'Everyday Android crypto spending, SafeLock savings, token safety checks, and voice-confirmed QR shop POS priced in Naira for Nigeria.',
  },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#FAF9F6] text-[#141A16] antialiased selection:bg-[#EAF4EF] selection:text-[#0E5E45]">
        <div className="flex min-h-screen flex-col">
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </div>
      </body>
    </html>
  )
}
