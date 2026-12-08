'use client'

import Link from 'next/link'
import { useState } from 'react'
import { APK_RELEASE_URL, GITHUB_REPO_URL } from '@/lib/links'

const NAV_LINKS = [
  { href: '/#modes', label: 'Product' },
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/#roadmap', label: 'Roadmap' },
  { href: '/about', label: 'About' },
  { href: '/privacy', label: 'Privacy' },
]

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-30 border-b border-[#E8EAE4] bg-[#FAF9F6]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 sm:px-10 lg:px-14">
        <div className="flex items-center gap-7">
          <Link href="/" onClick={() => setMenuOpen(false)} className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0E5E45] text-sm font-semibold text-white">
              ₦
            </span>
            <span className="text-[17px] font-semibold tracking-tight text-[#141A16]">Owoda</span>
          </Link>

          <nav className="hidden items-center gap-1 text-[13px] font-medium text-[#59645D] md:flex">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-lg px-3 py-1.5 transition-colors hover:bg-white hover:text-[#141A16]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden rounded-lg px-3 py-2 text-[13px] font-medium text-[#59645D] transition-colors hover:bg-white hover:text-[#141A16] sm:inline-flex"
          >
            GitHub
          </a>
          <a
            href={APK_RELEASE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-[#0E5E45] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#0A4B37]"
          >
            Get Android App
          </a>
          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E8EAE4] bg-white text-[#141A16] transition-colors hover:bg-[#F3F3EF] md:hidden"
          >
            <span className="text-sm font-medium leading-none">{menuOpen ? '✕' : '☰'}</span>
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav className="border-t border-[#E8EAE4] bg-[#FAF9F6] px-6 py-4 md:hidden">
          <div className="flex flex-col gap-1 text-sm font-medium text-[#59645D]">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 transition-colors hover:bg-white hover:text-[#141A16]"
              >
                {item.label}
              </Link>
            ))}
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 transition-colors hover:bg-white hover:text-[#141A16]"
            >
              Open Source on GitHub ↗
            </a>
          </div>
        </nav>
      ) : null}
    </header>
  )
}
