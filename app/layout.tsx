import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

function resolveMetadataBase(): URL {
  const candidate = process.env.APP_URL?.trim();
  if (candidate) {
    try {
      const parsed = new URL(candidate);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed;
      }
    } catch {
      // Fall back cleanly to canonical production domain
    }
  }
  return new URL('https://infinira.org');
}

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
  title: 'Interactive Architecture Vault (/blueprints) | Infinira',
  description:
    "Explore Infinira's production-grade enterprise system blueprints: Zero-Downtime ERP Sync, 12,500 TPS Payment Ledgers, Autonomous AI Orchestrators, and CRDT Inventory Meshes.",
  openGraph: {
    title: 'Infinira Architecture Vault — Walk Through Enterprise Systems Before Deployment',
    description:
      'Interactive system topologies, p99 latency budgets, Chaos Mode failover simulations, and downloadable CTO spec sheets from Infinira (https://infinira.org/).',
    url: 'https://infinira.org/blueprints',
    siteName: 'Infinira — The Infinite Era',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Infinira Interactive Architecture Vault (/blueprints)',
    description:
      'Inspect fault-tolerant enterprise architectures, trigger Chaos Mode failovers, and export CTO PDF briefs.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#060913] text-[#F8FAFC] antialiased selection:bg-[#06B6D4]/25 selection:text-[#F8FAFC]"
      >
        {children}
      </body>
    </html>
  );
}
