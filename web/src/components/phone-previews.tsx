export function BuyerPhonePreview() {
  return (
    <div className="mx-auto w-full max-w-[340px] rounded-2xl border border-[#E8EAE4] bg-[#F7F7F4] p-4 shadow-[0_14px_36px_-18px_rgba(20,26,22,0.12)]">
      {/* Header strip */}
      <div className="mb-3.5 flex items-center justify-between border-b border-[#E8EAE4] pb-3">
        <div>
          <p className="text-xs font-medium text-[#141A16]">Owoda · Personal Wallet</p>
          <p className="text-[11px] text-[#59645D]">tola.skr · Non-custodial MWA</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF4EF] px-2.5 py-0.5 text-[11px] font-medium text-[#0E5E45]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#0E5E45]" />
          Live NGN
        </span>
      </div>

      {/* Balance card */}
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

        {/* Pre-pay safety strip modeled cleanly */}
        <div className="mt-3.5 rounded-lg bg-[#F7F7F4] p-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-[#141A16]">
              Owoda · Pre-Pay Safety Check
            </span>
            <span className="rounded-full bg-[#EAF4EF] px-2 py-0.5 text-[10px] font-medium text-[#0E5E45]">
              Safe · 92/100
            </span>
          </div>
          <div className="mt-2.5 grid grid-cols-3 gap-2 text-[11px]">
            <div>
              <p className="text-[10px] text-[#59645D]">Liquidity</p>
              <p className="tabular font-medium text-[#141A16]">₦20.6B</p>
            </div>
            <div>
              <p className="text-[10px] text-[#59645D]">Top 10</p>
              <p className="tabular font-medium text-[#141A16]">18.4%</p>
            </div>
            <div>
              <p className="text-[10px] text-[#59645D]">Authorities</p>
              <p className="font-medium text-[#0E5E45]">Revoked</p>
            </div>
          </div>
        </div>
      </div>

      {/* Assets hairline rows */}
      <div className="overflow-hidden rounded-xl border border-[#E8EAE4] bg-white">
        {[
          { sym: 'SOL', name: 'Solana', qty: '25.2 SOL', ngn: '₦2,100,000', pct: '+4.2%' },
          { sym: 'USDC', name: 'USD Coin', qty: '1,108 USDC', ngn: '₦1,500,000', pct: '0.0%' },
          { sym: 'SKR', name: 'Seeker', qty: '109,760 SKR', ngn: '₦1,225,000', pct: '+2.8%' },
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

export function MerchantPhonePreview() {
  return (
    <div className="mx-auto w-full max-w-[330px] rounded-2xl border border-[#26322C] bg-[#121815] p-4 text-[#F4F6F4] shadow-[0_20px_50px_-24px_rgba(12,18,14,0.45)]">
      <div className="mb-4 flex items-center justify-between border-b border-[#26322C] pb-3">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#22C58B]" />
          <span className="text-xs font-medium text-[#95A39B]">Kemi&apos;s Kitchen · POS</span>
        </div>
        <span className="rounded-full bg-[#1B241F] px-2.5 py-0.5 text-[10px] font-medium text-[#22C58B]">
          Merchant mode
        </span>
      </div>

      <div className="space-y-1 pb-4">
        <p className="text-[11px] text-[#95A39B]">Today&apos;s sales</p>
        <div className="tabular flex items-baseline">
          <span className="mr-0.5 text-lg font-medium text-[#F4F6F4]/65">₦</span>
          <span className="text-[28px] font-semibold tracking-tight text-[#F4F6F4]">185,000</span>
        </div>
      </div>

      <div className="mb-4 grid grid-cols-2 border-y border-[#26322C] py-3">
        <div className="border-r border-[#26322C] pr-3">
          <p className="text-[10px] text-[#95A39B]">At receipt time</p>
          <p className="tabular mt-0.5 text-sm font-medium text-[#F4F6F4]">₦640,000</p>
        </div>
        <div className="pl-3">
          <div className="flex items-center justify-between">
            <p className="text-[10px] text-[#95A39B]">Live crypto value</p>
            <span className="tabular text-[10px] font-medium text-[#22C58B]">+₦14K</span>
          </div>
          <p className="tabular mt-0.5 text-sm font-medium text-[#F4F6F4]">₦654,000</p>
        </div>
      </div>

      <div className="rounded-xl bg-white p-4 text-[#141A16]">
        <div className="flex items-center justify-between">
          <span className="text-[11px] text-[#59645D]">Active QR invoice</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF4EF] px-2 py-0.5 text-[10px] font-medium text-[#0E5E45]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#0E5E45]" />
            Listening
          </span>
        </div>
        <div className="my-2.5 flex items-baseline justify-between">
          <div className="tabular flex items-baseline">
            <span className="mr-0.5 text-sm font-medium text-[#141A16]/65">₦</span>
            <span className="text-2xl font-semibold tracking-tight">15,000</span>
          </div>
          <span className="tabular text-xs font-medium text-[#0E5E45]">11.08 USDC</span>
        </div>
        <div className="flex items-center justify-between border-t border-[#E8EAE4] pt-2.5 text-[10px] text-[#59645D]">
          <span>Solana Pay QR · Safe (98/100)</span>
          <span className="tabular font-medium text-[#141A16]">14:52 left</span>
        </div>
      </div>

      <p className="mt-3 text-center text-[10px] text-[#95A39B]">
        Direct to merchant wallet · Non-custodial
      </p>
    </div>
  )
}
