import Link from 'next/link'

export function SiteFooter() {
  return (
    <footer className="border-t border-[#E8EAE4] bg-white">
      <div className="mx-auto max-w-7xl px-6 py-12 sm:px-10 lg:px-14">
        <div className="grid gap-10 sm:grid-cols-3">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#0E5E45] text-xs font-semibold text-white">
                ₦
              </span>
              <span className="text-[15px] font-semibold tracking-tight text-[#141A16]">Owoda</span>
            </div>
            <p className="max-w-xs text-xs leading-5 text-[#59645D]">
              Everyday crypto spending, savings, and shop counter payments priced in Naira for
              people and businesses across Nigeria.
            </p>
          </div>

          <div className="space-y-2.5 text-xs">
            <p className="font-medium text-[#141A16]">Product</p>
            <ul className="space-y-2 text-[#59645D]">
              <li>
                <Link href="/#modes" className="hover:text-[#141A16]">
                  Personal &amp; Shop POS
                </Link>
              </li>
              <li>
                <Link href="/#everyday" className="hover:text-[#141A16]">
                  Save, Split &amp; Safety
                </Link>
              </li>
              <li>
                <Link href="/#coingecko" className="hover:text-[#141A16]">
                  Pricing &amp; fees
                </Link>
              </li>
              <li>
                <Link href="/#solana-mobile" className="hover:text-[#141A16]">
                  Trust &amp; Seeker perks
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 text-xs">
            <p className="font-medium text-[#141A16]">Company &amp; Trust</p>
            <ul className="space-y-2 text-[#59645D]">
              <li>
                <Link href="/about" className="hover:text-[#141A16]">
                  About Owoda
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[#141A16]">
                  Privacy policy
                </Link>
              </li>
              <li>
                <a
                  href="https://www.coingecko.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#141A16]"
                >
                  Market data by CoinGecko
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#E8EAE4] pt-6 text-[11px] text-[#59645D] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Owoda. Self-custody app — never holds your keys or funds.</p>
          <a
            href="https://www.coingecko.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[#59645D] hover:text-[#141A16]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#0E5E45]" />
            <span>
              Data by <span className="font-medium text-[#141A16]">CoinGecko</span>
            </span>
          </a>
        </div>
      </div>
    </footer>
  )
}
