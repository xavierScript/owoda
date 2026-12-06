import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import './globals.css'

export const metadata: Metadata = {
  title: 'Owoda — Your Crypto. Your Spending. Your Naira.',
  description:
    'A native Android Solana spending and merchant POS app built for Nigeria. Naira-first portfolio valuations, QR checkout, CoinGecko token safety checks, and Price Watch alerts.',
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
