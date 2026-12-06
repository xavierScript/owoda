export function BuyerPhonePreview() {
  return (
    <div className="mx-auto w-full max-w-[355px] rounded-2xl border border-[#E8EAE4] bg-[#F7F7F4] p-4 shadow-[0_14px_36px_-18px_rgba(20,26,22,0.12)]">
      <div className="mb-3.5 flex items-center justify-between border-b border-[#E8EAE4] pb-3">
        <div>
          <p className="text-xs font-medium text-[#141A16]">Owoda · Personal Wallet</p>
          <p className="text-[11px] text-[#59645D]">tola.skr · Devnet &amp; Mainnet MWA</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF4EF] px-2.5 py-0.5 text-[11px] font-medium text-[#0E5E45]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#0E5E45]" />
          Live NGN
        </span>
      </div>

      {/* Balance + 4 quick actions */}
      <div className="mb-3 rounded-xl border border-[#E8EAE4] bg-white p-4">
        <p className="text-[11px] text-[#59645D]">Total portfolio value</p>
        <div className="tabular mt-1 flex items-baseline">
          <span className="mr-0.5 text-lg font-medium text-[#141A16]/65">₦</span>
          <span className="text-[28px] font-semibold tracking-tight text-[#141A16]">4,825,000</span>
        </div>
        <p className="tabular mt-1 text-[11px] text-[#59645D]">
          $3,562.80 · Realized <span className="font-medium text-[#0E5E45]">+₦312K</span> ·
          Unrealized <span className="font-medium text-[#0E5E45]">+₦94K</span>
        </p>

        <div className="mt-3.5 grid grid-cols-4 gap-1.5 text-center text-[10px] font-medium">
          <span className="rounded-lg bg-[#0E5E45] py-1.5 text-white">Pay QR</span>
          <span className="rounded-lg border border-[#E8EAE4] bg-[#FAF9F6] py-1.5 text-[#141A16]">
            Send ₦
          </span>
          <span className="rounded-lg border border-[#E8EAE4] bg-[#FAF9F6] py-1.5 text-[#141A16]">
            ₦ Calc
          </span>
          <span className="rounded-lg border border-[#E8EAE4] bg-[#FAF9F6] py-1.5 text-[#141A16]">
            Activity
          </span>
        </div>

        {/* Pre-pay safety & tape strip */}
        <div className="mt-3 rounded-lg bg-[#F7F7F4] p-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-[#141A16]">
              Safety Guard &amp; Trade Tape
            </span>
            <span className="rounded-full bg-[#EAF4EF] px-2 py-0.5 text-[10px] font-medium text-[#0E5E45]">
              Safe · 92/100
            </span>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2 text-[11px]">
            <div>
              <p className="text-[10px] text-[#59645D]">Liquidity</p>
              <p className="tabular font-medium text-[#141A16]">₦20.6B</p>
            </div>
            <div>
              <p className="text-[10px] text-[#59645D]">Top 10</p>
              <p className="tabular font-medium text-[#141A16]">18.4%</p>
            </div>
            <div>
              <p className="text-[10px] text-[#59645D]">24h Buys</p>
              <p className="tabular font-medium text-[#0E5E45]">64% buys</p>
            </div>
          </div>
        </div>
      </div>

      {/* Assets & RWA preview rows */}
      <div className="overflow-hidden rounded-xl border border-[#E8EAE4] bg-white">
        {[
          { sym: 'SOL', name: 'Solana', qty: '25.2 SOL', ngn: '₦2,100,000', pct: '+4.2%' },
          { sym: 'USDC', name: 'USD Coin', qty: '1,108 USDC', ngn: '₦1,500,000', pct: '0.0%' },
          { sym: 'XAU', name: 'Tokenized Gold (RWA)', qty: '0.33 XAU', ngn: '₦1,225,000', pct: '+1.4%' },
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
        Illustrative · Data by CoinGecko
      </p>
    </div>
  )
}
