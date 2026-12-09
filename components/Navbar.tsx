'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  onOpenBookDemo: () => void;
}

const NAV_LINKS = [
  { label: 'Home', href: 'https://infinira.org/', external: true, active: false },
  { label: 'Services', href: 'https://infinira.org/services', external: true, active: false },
  {
    label: 'ROI Simulator',
    href: 'https://infinira.org/roi-simulator',
    external: true,
    active: false,
  },
  { label: 'Live Sandbox', href: 'https://infinira.org/sandbox', external: true, active: false },
  { label: 'System Audit', href: 'https://infinira.org/audit', external: true, active: false },
  { label: 'Architecture Vault', href: '/blueprints', external: false, active: true },
];

export function Navbar({ onOpenBookDemo }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-40 h-16 border-b border-[#1E293B] bg-[#060913]/95 backdrop-blur">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="https://infinira.org/"
          className="text-lg font-bold tracking-tight text-[#F8FAFC] whitespace-nowrap shrink-0 hover:text-[#06B6D4] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] rounded px-1"
        >
          INFINIRA
        </a>

        {/* Zone 2: Primary Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-4 xl:gap-6 text-[13px] xl:text-sm font-medium min-w-0"
        >
          {NAV_LINKS.map((item) =>
            item.external ? (
              <a
                key={item.label}
                href={item.href}
                className="relative py-5 text-[#94A3B8] hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] rounded"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.label}
                href={item.href}
                aria-current={item.active ? 'page' : undefined}
                className="relative py-5 text-[#06B6D4] font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] rounded"
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-[#06B6D4]"
                />
              </Link>
            )
          )}
        </nav>

        {/* Zone 3: Primary CTA + Mobile Menu Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenBookDemo}
            className="rounded bg-[#06B6D4] px-4 py-2 text-xs sm:text-sm font-semibold text-[#060913] hover:bg-[#22D3EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8FAFC]"
          >
            Book Demo
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex items-center justify-center rounded border border-[#1E293B] bg-[#0B1120] p-2 text-[#CBD5E1] hover:text-[#F8FAFC] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden border-b border-[#1E293B] bg-[#0B1120] px-4 py-3 space-y-1"
        >
          {NAV_LINKS.map((item) =>
            item.external ? (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block rounded px-3 py-2.5 text-sm font-medium text-[#94A3B8] hover:bg-[#060913] hover:text-[#F8FAFC]"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                aria-current="page"
                className="block rounded px-3 py-2.5 text-sm font-semibold text-[#06B6D4] bg-[#060913] border border-[#1E293B]"
              >
                {item.label}
              </Link>
            )
          )}
        </nav>
      )}
    </header>
  );
}
