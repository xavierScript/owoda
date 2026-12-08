'use client'

import { useState } from 'react'

interface DeckCard {
  id: string
  pill: string
  tag: string
  heading: string
  caption: string
  amount: string
  subline: string
  badge: string
  rows: { label: string; value: string; accent?: boolean }[]
}

const DECK: DeckCard[] = [
  {
    id: 'invoice',
    pill: 'Shop Counter POS',
    tag: 'MERCHANT POS & SOUNDBOX',
    heading: "Kemi's Kitchen",
    caption: 'Enter Naira total · Customer scans QR',
    amount: '₦25,000',
    subline: 'Spoken voice alert: "Payment received!"',
    badge: 'Confirmed',
    rows: [
      { label: 'Settlement & fee', value: '0.25% (cap ₦500) · 0% Seeker' },
      { label: 'Sales analytics', value: '7-day Naira chart & token mix' },
      { label: 'Bookkeeping', value: '1-tap CSV statement export', accent: true },
    ],
  },
  {
    id: 'save',
    pill: 'Owoda Save',
    tag: 'SAFELOCK & TARGET SAVE',
    heading: 'House Rent Vault',
    caption: 'Stay disciplined without giving up control',
    amount: '₦485,000',
    subline: 'Timed SafeLock or flexible Target Save',
    badge: 'Your wallet only',
    rows: [
      { label: 'Control', value: 'Nobody else can touch your funds' },
      { label: 'Weekly nudges', value: 'Optional top-up reminders' },
      { label: 'At unlock', value: 'Full balance returned to you', accent: true },
    ],
  },
  {
    id: 'send',
    pill: 'Send & Split ₦',
    tag: 'TRANSFERS & GROUP BILLS',
    heading: 'Dinner Split · 4 Friends',
    caption: 'Divide any Naira bill & share on WhatsApp',
    amount: '₦6,000 each',
    subline: 'From ₦24,000 total · Zero transfer fee',
    badge: 'Free P2P',
    rows: [
      { label: 'Send again', value: 'Saved contacts & .skr names' },
      { label: 'Bill splitting', value: '2 to 12 friends in one tap' },
      { label: 'Receipt', value: 'Shareable proof on WhatsApp', accent: true },
    ],
  },
  {
    id: 'safety',
    pill: 'Safety Check',
    tag: 'CHECK BEFORE YOU BUY',
    heading: 'Token Risk Summary',
    caption: 'Plain-English check before you spend',
    amount: 'Safe · 92/100',
    subline: 'Healthy liquidity & active buyer demand',
    badge: 'Verified data',
    rows: [
      { label: 'Market depth', value: '₦20.6B available liquidity' },
      { label: 'Top 10 holders', value: '18.4% of supply' },
      { label: 'Contract traps', value: 'None detected', accent: true },
    ],
  },
  {
    id: 'rwa',
    pill: 'FX Shield & Gold',
    tag: 'NAIRA FX SHIELD & MARKETS',
    heading: 'Compare Against Naira',
    caption: 'See 30-day, 90-day & 1-year history',
    amount: '₦3,685,000',
    subline: 'Track US Dollars, Gold & US Stocks in ₦',
    badge: 'Historical data',
    rows: [
      { label: 'Simulator', value: 'Test ₦100k, ₦500k, or ₦1M' },
      { label: 'Assets covered', value: 'USDC · Gold · SOL · US Stocks' },
      { label: 'Transparency', value: 'Live prices, no financial hype', accent: true },
    ],
  },
  {
    id: 'watch',
    pill: 'Price Alerts',
    tag: 'SMART NAIRA ALERTS',
    heading: 'Never Miss a Move',
    caption: 'Quiet alerts when Naira targets hit',
    amount: '₦85,000',
    subline: 'Push alert delivered to your Android phone',
    badge: 'No spam',
    rows: [
      { label: 'Alert types', value: 'Target ₦, 24h swings & drops' },
      { label: 'Privacy', value: 'Hide balances anytime in public' },
      { label: 'Cooldowns', value: 'You choose how often it alerts', accent: true },
    ],
  },
]

export function StackedShowcase() {
  const [active, setActive] = useState(0)

  function nextCard() {
    setActive((prev) => (prev + 1) % DECK.length)
  }

  function prevCard() {
    setActive((prev) => (prev - 1 + DECK.length) % DECK.length)
  }

  return (
    <section id="inside" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-16 sm:px-10 lg:px-14">
      <div className="overflow-hidden rounded-[28px] bg-[#EDE1D1] px-7 py-12 sm:px-12 sm:py-16">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#5E5142]">
              02 / INSIDE THE APP
            </p>
            <h2 className="text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-[#141A16] sm:text-[42px]">
              One Naira screen.
              <br />
              <span className="text-[#7A6A58]">Every everyday flow.</span>
            </h2>
            <p className="max-w-lg text-[15px] leading-7 text-[#554B3F]">
              Tap through the cards to see how Owoda handles shop counter payments with voice
              alerts, disciplined savings goals, group bill splits, plain-English token safety
              checks, and Naira price alerts.
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {DECK.map((card, idx) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setActive(idx)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                    active === idx
                      ? 'bg-[#141A16] text-white'
                      : 'bg-white/65 text-[#4A4137] hover:bg-white'
                  }`}
                >
                  0{idx + 1} · {card.pill}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={prevCard}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D4C5B2] bg-white/80 text-sm text-[#141A16] transition-colors hover:bg-white"
                aria-label="Previous card"
              >
                ←
              </button>
              <button
                type="button"
                onClick={nextCard}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D4C5B2] bg-white/80 text-sm text-[#141A16] transition-colors hover:bg-white"
                aria-label="Next card"
              >
                →
              </button>
              <span className="tabular ml-1 text-xs font-medium text-[#5E5142]">
                0{active + 1} / 0{DECK.length}
              </span>
            </div>
          </div>

          <div className="px-2 lg:col-span-6 lg:px-0">
            <div className="relative mx-auto h-[378px] w-full max-w-[420px]">
              {DECK.map((card, idx) => {
                const offset = (idx - active + DECK.length) % DECK.length
                const isFront = offset === 0
                const translateX = offset === 0 ? 0 : offset === 1 ? 12 : offset === 2 ? -12 : 6
                const translateY = Math.min(offset * 11, 36)
                const rotate = offset === 0 ? -1 : offset === 1 ? 3.5 : offset === 2 ? -4 : 1.5
                const scale = Math.max(0.86, 1 - offset * 0.035)
                const zIndex = DECK.length - offset
                const opacity = offset === 0 ? 1 : offset === 1 ? 0.92 : offset === 2 ? 0.78 : 0.4

                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => (isFront ? nextCard() : setActive(idx))}
                    style={{
                      transform: `translateX(${translateX}px) translateY(${translateY}px) rotate(${rotate}deg) scale(${scale})`,
                      zIndex,
                      opacity,
                    }}
                    className="absolute inset-x-0 top-2 w-full cursor-pointer rounded-2xl border border-[#E5DFD6] bg-white p-6 text-left shadow-[0_20px_50px_-20px_rgba(20,26,22,0.22)] transition-all duration-300 ease-out hover:shadow-[0_24px_56px_-18px_rgba(20,26,22,0.28)]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-[#59645D]">
                        {card.tag}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF4EF] px-2.5 py-0.5 text-[11px] font-medium text-[#0E5E45]">
                        <span>✓</span>
                        <span>{card.badge}</span>
                      </span>
                    </div>

                    <div className="mt-4">
                      <p className="text-sm font-medium text-[#141A16]">{card.heading}</p>
                      <p className="text-xs text-[#59645D]">{card.caption}</p>
                    </div>

                    <div className="mt-4 border-y border-[#E8EAE4] py-4">
                      <p className="tabular text-3xl font-semibold tracking-tight text-[#141A16]">
                        {card.amount}
                      </p>
                      <p className="tabular mt-1 text-xs text-[#59645D]">{card.subline}</p>
                    </div>

                    <div className="mt-4 space-y-2.5">
                      {card.rows.map((r) => (
                        <div key={r.label} className="flex items-center justify-between text-xs">
                          <span className="text-[#59645D]">{r.label}</span>
                          <span
                            className={`tabular font-medium ${
                              r.accent ? 'text-[#0E5E45]' : 'text-[#141A16]'
                            }`}
                          >
                            {r.value}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-5 flex items-center justify-between text-[11px] text-[#59645D]">
                      <span>Data provided by CoinGecko</span>
                      <span className="font-medium text-[#0E5E45]">Tap card →</span>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
