'use client'

import { useState } from 'react'

const ITEMS = [
  { label: 'Naira-first balances', tag: 'NGN' },
  { label: 'Owoda Save · SafeLock PDA', tag: 'On-Chain' },
  { label: 'Target Save crypto goals', tag: 'Save' },
  { label: 'Owoda SoundBox voice alerts', tag: 'POS' },
  { label: 'Naira FX Shield (30D / 90D / 1Y)', tag: 'CoinGecko' },
  { label: 'Split Bill & Request ₦', tag: 'P2P' },
  { label: 'Saved Beneficiaries & .skr', tag: null },
  { label: 'Balance Privacy eye toggle', tag: null },
  { label: 'Merchant CSV statements', tag: null },
  { label: 'Tokenized Stocks & Gold', tag: 'RWA' },
  { label: 'CoinGecko Safety Guard', tag: '51M+ tokens' },
  { label: 'Seeker Genesis Token', tag: 'SGT' },
]

export function FeatureMarquee() {
  const [paused, setPaused] = useState(false)

  return (
    <div className="relative border-y border-[#E8EAE4] bg-[#FAF9F6] py-4">
      <div className="mx-auto max-w-7xl overflow-hidden px-6 sm:px-10 lg:px-14">
        <div className="relative overflow-hidden pr-12">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#FAF9F6] to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-10 z-10 w-14 bg-gradient-to-l from-[#FAF9F6] to-transparent" />

          <div
            className={`animate-owoda-marquee items-center gap-8 ${paused ? 'paused' : ''}`}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            {[...ITEMS, ...ITEMS].map((item, idx) => (
              <div key={`${item.label}-${idx}`} className="flex shrink-0 items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#E8EAE4] bg-white text-[11px] font-medium text-[#0E5E45]">
                  ₦
                </span>
                <span className="text-[13px] font-medium text-[#141A16]">{item.label}</span>
                {item.tag ? (
                  <span className="rounded-full bg-[#0E5E45] px-2 py-0.5 text-[10px] font-medium text-white">
                    {item.tag}
                  </span>
                ) : null}
              </div>
            ))}
          </div>

          <button
            type="button"
            aria-label={paused ? 'Play feature strip' : 'Pause feature strip'}
            onClick={() => setPaused((p) => !p)}
            className="absolute right-0 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-[#E8EAE4] bg-white text-[11px] font-semibold text-[#0E5E45] shadow-xs transition-colors hover:bg-[#EAF4EF]"
          >
            {paused ? '▶' : 'II'}
          </button>
        </div>
      </div>
    </div>
  )
}
