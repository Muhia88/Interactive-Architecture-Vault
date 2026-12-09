import { ImageResponse } from 'next/og';

export const alt = 'Infinira Interactive Architecture Vault (/blueprints)';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

const CARDS = [
  { code: 'BP-01', title: 'Legacy-to-Cloud ERP Sync', metric: '38ms p99 · 99.999%' },
  { code: 'BP-02', title: 'Multi-Rail Payment Ledger', metric: '12,500 TPS · RPO 0s' },
  { code: 'BP-03', title: 'Autonomous AI Orchestrator', metric: '94% Auto-Resolution' },
  { code: 'BP-04', title: 'Real-Time Inventory Mesh', metric: '<150ms Sync · -61% Stockouts' },
];

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '1200px',
          height: '630px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#060913',
          backgroundImage: 'radial-gradient(#1E293B 1.2px, transparent 1.2px)',
          backgroundSize: '28px 28px',
          padding: '54px 64px',
          color: '#F8FAFC',
          fontFamily: 'sans-serif',
          border: '1px solid #1E293B',
        }}
      >
        {/* Top Row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '14px',
                height: '14px',
                backgroundColor: '#06B6D4',
                borderRadius: '2px',
                display: 'flex',
              }}
            />
            <span
              style={{
                fontSize: '24px',
                fontWeight: 700,
                letterSpacing: '0.06em',
                color: '#F8FAFC',
              }}
            >
              INFINIRA
            </span>
          </div>
          <span
            style={{
              fontSize: '18px',
              color: '#06B6D4',
              fontFamily: 'monospace',
            }}
          >
            infinira.org/blueprints
          </span>
        </div>

        {/* Center Headline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <span
            style={{
              fontSize: '18px',
              color: '#10B981',
              fontFamily: 'monospace',
              letterSpacing: '0.04em',
            }}
          >
            INTERACTIVE ARCHITECTURE VAULT · 4 REFERENCE TOPOLOGIES
          </span>
          <div
            style={{
              fontSize: '52px',
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: '-0.02em',
              color: '#F8FAFC',
              maxWidth: '980px',
              display: 'flex',
            }}
          >
            Walk Through Enterprise Systems Before They Are Built
          </div>
          <div
            style={{
              fontSize: '22px',
              color: '#94A3B8',
              lineHeight: 1.4,
              maxWidth: '900px',
              display: 'flex',
            }}
          >
            Inspect p99 latency budgets, wire contracts, and Chaos Mode failover simulations.
          </div>
        </div>

        {/* Bottom Blueprint Cards */}
        <div
          style={{
            display: 'flex',
            gap: '16px',
          }}
        >
          {CARDS.map((card) => (
            <div
              key={card.code}
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                backgroundColor: '#0B1120',
                border: '1px solid #1E293B',
                borderRadius: '4px',
                padding: '16px 18px',
                gap: '8px',
              }}
            >
              <span
                style={{
                  fontSize: '14px',
                  fontFamily: 'monospace',
                  color: '#06B6D4',
                  fontWeight: 700,
                }}
              >
                {card.code}
              </span>
              <span
                style={{
                  fontSize: '17px',
                  fontWeight: 600,
                  color: '#F8FAFC',
                }}
              >
                {card.title}
              </span>
              <span
                style={{
                  fontSize: '14px',
                  fontFamily: 'monospace',
                  color: '#10B981',
                }}
              >
                {card.metric}
              </span>
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
