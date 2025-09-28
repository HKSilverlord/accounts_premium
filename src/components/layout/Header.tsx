import Link from 'next/link'

export default function Header() {
  return (
    <header className="border-b">
      <div className="container h-16 flex items-center justify-between">
        <Link href="/" className="font-semibold">
          My E‑commerce
        </Link>
        <nav className="flex items-center gap-4 text-sm text-gray-600">
          <Link href="/">Trang chủ</Link>
          <a href="#contact">Liên hệ</a>
        </nav>
      </div>
    </header>
  )
}
