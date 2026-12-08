'use client'

import { useState } from 'react'
import { COINGECKO_REFERRAL_URL } from '@/lib/links'

const MERCHANT_BARS = [
  { day: 'Mon', pct: 42 },
  { day: 'Tue', pct: 64 },
  { day: 'Wed', pct: 35 },
  { day: 'Thu', pct: 78 },
  { day: 'Fri', pct: 56 },
  { day: 'Sat', pct: 86 },
  { day: 'Today', pct: 100, today: true },
]

export function BuyerPhonePreview() {
  const [mode, setMode] = useState<'PERSONAL' | 'MERCHANT'>('PERSONAL')
  const [masked, setMasked] = useState(false)

  return (
    <div className="mx-auto w-full max-w-[365px] rounded-[24px] border border-[#E8EAE4] bg-[#F7F7F4] p-4 shadow-[0_18px_42px_-20px_rgba(20,26,22,0.16)]">
      {/* Interactive Mode Switcher inside phone preview */}
      <div className="mb-3.5 flex items-center justify-between border-b border-[#E8EAE4] pb-3">
        <div>
          <p className="text-xs font-semibold text-[#141A16]">Owoda</p>
          <p className="text-[11px] text-[#59645D]">
            {mode === 'PERSONAL' ? 'tola.skr · Self-custody' : "Kemi's Kitchen · POS"}
          </p>
        </div>

        <div
          className="inline-flex rounded-full border border-[#E8EAE4] bg-white p-0.5 text-[10px] font-semibold"
          role="tablist"
          aria-label="Preview mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'PERSONAL'}
            onClick={() => setMode('PERSONAL')}
            className={`cursor-pointer rounded-full px-2.5 py-1 transition-colors ${
              mode === 'PERSONAL' ? 'bg-[#0E5E45] text-white' : 'text-[#59645D] hover:text-[#141A16]'
            }`}
          >
            Personal
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'MERCHANT'}
            onClick={() => setMode('MERCHANT')}
            className={`cursor-pointer rounded-full px-2.5 py-1 transition-colors ${
              mode === 'MERCHANT' ? 'bg-[#141A16] text-white' : 'text-[#59645D] hover:text-[#141A16]'
            }`}
          >
            Business
          </button>
        </div>
      </div>

      {mode === 'PERSONAL' ? (
        <>
          {/* Personal Balance + Privacy Eye Toggle + 4 Quick Actions */}
          <div className="mb-3 rounded-xl border border-[#E8EAE4] bg-white p-4">
            <div className="flex items-center justify-between">
              <p className="text-[11px] text-[#59645D]">Total balance (Naira)</p>
              <button
                type="button"
                onClick={() => setMasked((prev) => !prev)}
                className="cursor-pointer rounded-full bg-[#F3F3EF] px-2 py-0.5 text-[10px] font-medium text-[#59645D] transition-colors hover:text-[#141A16]"
              >
                {masked ? 'Show ₦' : 'Hide ₦'}
              </button>
            </div>
            <div className="tabular mt-1 flex items-baseline">
              <span className="mr-0.5 text-lg font-medium text-[#141A16]/65">₦</span>
              <span className="text-[28px] font-semibold tracking-tight text-[#141A16]">
                {masked ? '•••••••' : '4,825,000'}
              </span>
            </div>
            <p className="tabular mt-1 text-[11px] text-[#59645D]">
              {masked ? '•••• · Profit hidden' : '$3,562.80 · Profit '}
              {!masked ? <span className="font-medium text-[#0E5E45]">+₦406K</span> : null}
            </p>

            <div className="mt-3.5 grid grid-cols-4 gap-1.5 text-center text-[10px] font-medium">
              <span className="rounded-lg bg-[#0E5E45] py-1.5 text-white">Pay QR</span>
              <span className="rounded-lg border border-[#E8EAE4] bg-[#FAF9F6] py-1.5 text-[#141A16]">
                Send ₦
              </span>
              <span className="rounded-lg border border-[#E8EAE4] bg-[#FAF9F6] py-1.5 text-[#141A16]">
                Split ₦
              </span>
              <span className="rounded-lg border border-[#E8EAE4] bg-[#FAF9F6] py-1.5 text-[#141A16]">
                Activity
              </span>
            </div>

            {/* Owoda Save highlight strip */}
            <div className="mt-3 flex items-center justify-between rounded-lg border border-[#C5E1D3] bg-[#EDF6F1] px-3 py-2.5">
              <div>
                <p className="text-[11px] font-semibold text-[#141A16]">Owoda Save</p>
                <p className="text-[10px] text-[#4D5A53]">SafeLock vaults &amp; Target Save</p>
              </div>
              <span className="tabular rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#0E5E45]">
                {masked ? '₦ ••••' : '₦485K saved'}
              </span>
            </div>
          </div>

          {/* Assets & Gold preview rows */}
          <div className="overflow-hidden rounded-xl border border-[#E8EAE4] bg-white">
            {[
              { sym: 'SOL', name: 'Solana', qty: '25.2 SOL', ngn: '₦2,100,000', pct: '+4.2%' },
              { sym: 'USDC', name: 'US Dollar (USDC)', qty: '1,108 USDC', ngn: '₦1,500,000', pct: '0.0%' },
              { sym: 'XAU', name: 'Gold (Tokenized)', qty: '0.33 XAU', ngn: '₦1,225,000', pct: '+1.4%' },
            ].map((row, idx, arr) => (
              <div
                key={row.sym}
                className={`flex items-center justify-between px-3.5 py-2.5 ${
                  idx !== arr.length - 1 ? 'border-b border-[#E8EAE4]' : ''
                }`}
              >
                <div>
                  <p className="text-xs font-medium text-[#141A16]">{row.name}</p>
                  <p className="tabular text-[10px] text-[#59645D]">
                    {masked ? '••••' : row.qty}
                  </p>
                </div>
                <div className="text-right">
                  <p className="tabular text-xs font-medium text-[#141A16]">
                    {masked ? '₦ •••••' : row.ngn}
                  </p>
                  <p className="tabular text-[10px] text-[#0E5E45]">{row.pct}</p>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          {/* Dark Business POS Terminal Card */}
          <div className="mb-3 rounded-xl bg-[#10201A] p-4 text-white">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[#9DB3A8]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#34D399]" />
                SoundBox On
              </span>
              <button
                type="button"
                onClick={() => setMasked((prev) => !prev)}
                className="cursor-pointer rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium text-[#D1E3DA] transition-colors hover:bg-white/20"
              >
                {masked ? 'Show ₦' : 'Hide ₦'}
              </button>
            </div>

            <p className="mt-2.5 text-[10px] uppercase tracking-wider text-[#9DB3A8]">
              Today&apos;s Sales
            </p>
            <p className="tabular mt-0.5 text-[26px] font-semibold tracking-tight text-white">
              {masked ? '₦ ••••••' : '₦148,500'}
            </p>

            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/10 pt-2.5 text-[10px]">
              <div>
                <p className="text-[#9DB3A8]">Paid</p>
                <p className="tabular font-semibold text-[#34D399]">9</p>
              </div>
              <div>
                <p className="text-[#9DB3A8]">Avg Ticket</p>
                <p className="tabular font-semibold text-white">{masked ? '₦ •••' : '₦16.5K'}</p>
              </div>
              <div>
                <p className="text-[#9DB3A8]">POS Fee</p>
                <p className="tabular font-semibold text-[#34D399]">0.25%</p>
              </div>
            </div>
          </div>

          {/* 7-Day Sales Analytics Card */}
          <div className="rounded-xl border border-[#E8EAE4] bg-white p-3.5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-[#141A16]">Sales Analytics</p>
                <p className="tabular text-[10px] text-[#59645D]">
                  7-day total: <span className="font-semibold text-[#141A16]">{masked ? '₦ ••••' : '₦642K'}</span>
                </p>
              </div>
              <span className="rounded-full bg-[#EAF4EF] px-2 py-0.5 text-[10px] font-semibold text-[#0E5E45]">
                92% paid
              </span>
            </div>

            <div className="mt-3 flex h-16 items-end justify-between gap-1.5 rounded-lg bg-[#F3F3EF] px-2.5 pb-2 pt-3">
              {MERCHANT_BARS.map((bar) => (
                <div key={bar.day} className="flex flex-1 flex-col items-center justify-end gap-1">
                  <div
                    style={{ height: `${Math.max(18, Math.round((bar.pct / 100) * 34))}px` }}
                    className={`w-full max-w-[20px] rounded-sm ${
                      bar.today ? 'bg-[#0E5E45]' : 'bg-[#0E5E45]/35'
                    }`}
                  />
                  <span
                    className={`text-[8px] ${
                      bar.today ? 'font-semibold text-[#141A16]' : 'text-[#59645D]'
                    }`}
                  >
                    {bar.day}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-2.5 flex items-center justify-between rounded-lg bg-[#EDF6F1] px-2.5 py-2 text-[10px] text-[#0E5E45]">
              <span className="font-medium">🔊 &ldquo;Payment received: ₦25,000&rdquo;</span>
              <span className="tabular font-semibold">SOL 68%</span>
            </div>
          </div>
        </>
      )}

      <p className="mt-3 text-center text-[10px] text-[#59645D]">
        Illustrative preview ·{' '}
        <a
          href={COINGECKO_REFERRAL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-[#CBD5CE] underline-offset-2 hover:text-[#141A16]"
        >
          Data provided by CoinGecko
        </a>
      </p>
    </div>
  )
}
