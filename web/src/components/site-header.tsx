import Link from 'next/link'

const APK_RELEASE_URL =
  process.env.NEXT_PUBLIC_APK_URL || 'https://github.com/your-org/owoda/releases/latest'

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E8EAE4] bg-[#FAF9F6]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 sm:px-10 lg:px-14">
        <div className="flex items-center gap-7">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0E5E45] text-sm font-semibold text-white">
              ₦
            </span>
            <span className="text-[17px] font-semibold tracking-tight text-[#141A16]">Owoda</span>
          </Link>

          <nav className="hidden items-center gap-1 text-[13px] font-medium text-[#59645D] sm:flex">
            <Link
              href="/#modes"
              className="rounded-lg px-3 py-1.5 transition-colors hover:bg-white hover:text-[#141A16]"
            >
              Product
            </Link>
            <Link
              href="/#how-it-works"
              className="rounded-lg px-3 py-1.5 transition-colors hover:bg-white hover:text-[#141A16]"
            >
              How it works
            </Link>
            <Link
              href="/about"
              className="rounded-lg px-3 py-1.5 transition-colors hover:bg-white hover:text-[#141A16]"
            >
              About
            </Link>
            <Link
              href="/privacy"
              className="rounded-lg px-3 py-1.5 transition-colors hover:bg-white hover:text-[#141A16]"
            >
              Privacy
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/about"
            className="text-[13px] font-medium text-[#59645D] transition-colors hover:text-[#141A16] sm:hidden"
          >
            About
          </Link>
          <a
            href={APK_RELEASE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-[#0E5E45] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#0A4B37]"
          >
            Get Android App
          </a>
        </div>
      </div>
    </header>
  )
}
