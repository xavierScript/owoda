import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import './globals.css'

export const metadata: Metadata = {
  title: 'Owoda — Your Crypto. Your Spending. Your Naira.',
  description:
    'The everyday Android crypto app built for Nigeria. Track balances in Naira, save with SafeLock and Target Save, split bills, check token safety, and accept voice-confirmed QR payments.',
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
