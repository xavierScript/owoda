export function BuyerPhonePreview() {
  return (
    <div className="mx-auto w-full max-w-[355px] rounded-2xl border border-[#E8EAE4] bg-[#F7F7F4] p-4 shadow-[0_14px_36px_-18px_rgba(20,26,22,0.12)]">
      <div className="mb-3.5 flex items-center justify-between border-b border-[#E8EAE4] pb-3">
        <div>
          <p className="text-xs font-medium text-[#141A16]">Owoda · Personal</p>
          <p className="text-[11px] text-[#59645D]">tola.skr · Self-custody wallet</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF4EF] px-2.5 py-0.5 text-[11px] font-medium text-[#0E5E45]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#0E5E45]" />
          Live ₦ Rates
        </span>
      </div>

      {/* Balance + 4 quick actions */}
      <div className="mb-3 rounded-xl border border-[#E8EAE4] bg-white p-4">
        <div className="flex items-center justify-between">
          <p className="text-[11px] text-[#59645D]">Total balance (Naira)</p>
          <span className="text-[10px] font-medium text-[#59645D]">Tap eye to hide</span>
        </div>
        <div className="tabular mt-1 flex items-baseline">
          <span className="mr-0.5 text-lg font-medium text-[#141A16]/65">₦</span>
          <span className="text-[28px] font-semibold tracking-tight text-[#141A16]">4,825,000</span>
        </div>
        <p className="tabular mt-1 text-[11px] text-[#59645D]">
          $3,562.80 · Profit <span className="font-medium text-[#0E5E45]">+₦406K</span>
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
            ₦485K saved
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
              <p className="tabular text-[10px] text-[#59645D]">{row.qty}</p>
            </div>
            <div className="text-right">
              <p className="tabular text-xs font-medium text-[#141A16]">{row.ngn}</p>
              <p className="tabular text-[10px] text-[#0E5E45]">{row.pct}</p>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-3 text-center text-[10px] text-[#59645D]">
        Illustrative · Live prices by CoinGecko
      </p>
    </div>
  )
}
