import Link from "next/link"
import { Logo } from "@/components/logo"

export function Header() {
  return (
    <header className="border-b border-[#3C493F]/10 bg-white/80 backdrop-blur-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Logo size="small" />

          <nav className="flex items-center gap-6">
            <Link href="/" className="text-sm font-medium text-[#3C493F] hover:text-[#3C493F]/80 transition-colors">
              Home
            </Link>
            <Link
              href="/about"
              className="text-sm font-medium text-[#3C493F] hover:text-[#3C493F]/80 transition-colors"
            >
              About
            </Link>
            <Link href="/faq" className="text-sm font-medium text-[#3C493F] hover:text-[#3C493F]/80 transition-colors">
              FAQ
            </Link>
            <Link
              href="/privacy"
              className="text-sm font-medium text-[#3C493F] hover:text-[#3C493F]/80 transition-colors"
            >
              Privacy & Security
            </Link>
          </nav>
        </div>
      </div>
    </header>
  )
}
