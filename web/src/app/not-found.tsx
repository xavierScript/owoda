import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-5 py-24 text-center sm:px-8">
      <p className="tabular text-xs font-medium uppercase tracking-wider text-[#0E5E45]">404</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#141A16]">
        Page not found
      </h1>
      <p className="mt-2 text-sm text-[#59645D]">
        That link does not exist on Owoda. Head back to the overview or read about the app.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          href="/"
          className="rounded-lg bg-[#0E5E45] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#0A4B37]"
        >
          Back to Owoda
        </Link>
        <Link
          href="/about"
          className="rounded-lg border border-[#E8EAE4] bg-white px-5 py-2.5 text-xs font-medium text-[#141A16] transition-colors hover:bg-[#F3F3EF]"
        >
          About
        </Link>
      </div>
    </div>
  )
}
