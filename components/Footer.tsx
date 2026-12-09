import React from 'react';
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="no-print border-t border-[#1E293B] bg-[#060913] mt-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="text-base font-bold tracking-tight text-[#F8FAFC]">
            INFINIRA
          </div>
          <p className="mt-1 text-xs sm:text-sm text-[#94A3B8]">
            The Infinite Era — Digitalizing Systems. Innervating Worlds.
          </p>
        </div>

        <nav
          aria-label="Footer Navigation"
          className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#94A3B8]"
        >
          <a href="https://infinira.org/" className="hover:text-[#F8FAFC] transition-colors">
            Home
          </a>
          <a
            href="https://infinira.org/services"
            className="hover:text-[#F8FAFC] transition-colors"
          >
            Services
          </a>
          <a
            href="https://infinira.org/roi-simulator"
            className="hover:text-[#F8FAFC] transition-colors"
          >
            ROI Simulator
          </a>
          <a
            href="https://infinira.org/sandbox"
            className="hover:text-[#F8FAFC] transition-colors"
          >
            Live Sandbox
          </a>
          <a
            href="https://infinira.org/audit"
            className="hover:text-[#F8FAFC] transition-colors"
          >
            System Audit
          </a>
          <Link href="/blueprints" className="text-[#06B6D4] font-medium">
            Architecture Vault
          </Link>
        </nav>

        <div className="flex flex-col sm:items-end gap-1 text-xs text-[#94A3B8]">
          <a
            href="mailto:hello@infinira.org"
            className="font-mono text-[#06B6D4] hover:underline"
          >
            hello@infinira.org
          </a>
          <span className="text-[#64748B]">
            © {new Date().getFullYear()} Infinira. Enterprise Systems Engineering.
          </span>
        </div>
      </div>
    </footer>
  );
}
