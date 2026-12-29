import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-border/90 bg-surface mt-auto">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>
            <strong className="text-foreground font-semibold">
              QuickTools Vault
            </strong>{' '}
            — 100% browser-local execution · 0 bytes uploaded
          </span>
        </div>

        <nav className="flex flex-wrap items-center gap-5" aria-label="Legal and compliance links">
          <Link href="/intranet" className="hover:text-foreground transition">
            Self-Host / Intranet
          </Link>
          <Link href="/privacy" className="hover:text-foreground transition">
            Privacy &amp; Zero-Egress
          </Link>
          <Link href="/terms" className="hover:text-foreground transition">
            Terms &amp; Disclaimers
          </Link>
          <Link href="/licenses" className="hover:text-foreground transition">
            Open-Source Licenses
          </Link>
        </nav>
      </div>
    </footer>
  );
}