export default function Footer() {
  return (
    <footer className="border-t mt-12">
      <div className="container py-8 text-sm text-gray-600 flex items-center justify-between">
        <p>© {new Date().getFullYear()} My E‑commerce</p>
        <p id="contact">Liên hệ: Zalo / Messenger</p>
      </div>
    </footer>
  )
}
