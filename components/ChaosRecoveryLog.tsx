'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, ShieldAlert, Terminal } from 'lucide-react';
import type { BlueprintDefinition, ChaosRecoveryStep } from '@/data/blueprints';

interface ChaosRecoveryLogProps {
  blueprint: BlueprintDefinition;
  chaosMode: boolean;
}

const PHASE_STYLES: Record<ChaosRecoveryStep['phase'], string> = {
  FAULT: 'text-[#FCA5A5] bg-[#EF4444]/15 border-[#EF4444]/40',
  BREAKER: 'text-[#FCD34D] bg-[#F59E0B]/15 border-[#F59E0B]/40',
  REROUTE: 'text-[#67E8F9] bg-[#06B6D4]/15 border-[#06B6D4]/40',
  VERIFY: 'text-[#A5B4FC] bg-[#6366F1]/15 border-[#6366F1]/40',
  HEALED: 'text-[#6EE7B7] bg-[#10B981]/15 border-[#10B981]/40',
};

function ChaosLogStream({ blueprint }: { blueprint: BlueprintDefinition }) {
  const [visibleCount, setVisibleCount] = useState(1);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stepDelay = reducedMotion ? 0 : 280;

    const timer = window.setInterval(() => {
      setVisibleCount((prev) => {
        if (prev >= blueprint.chaos.steps.length) {
          window.clearInterval(timer);
          return prev;
        }
        return reducedMotion ? blueprint.chaos.steps.length : prev + 1;
      });
    }, stepDelay);

    return () => window.clearInterval(timer);
  }, [blueprint.chaos.steps.length]);

  const visibleSteps = blueprint.chaos.steps.slice(0, visibleCount);
  const completed = visibleCount >= blueprint.chaos.steps.length;

  return (
    <section
      aria-label="Live Chaos Failover Recovery Log"
      className="mt-4 rounded border border-[#EF4444]/40 bg-[#0B1120] overflow-hidden"
    >
      <div className="border-b border-[#1E293B] bg-[#080D1A] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
          <h3 className="text-xs sm:text-sm font-semibold text-[#F8FAFC]">
            Failover &amp; Recovery Execution Trace — {blueprint.chaos.scenarioTitle}
          </h3>
        </div>
        <div className="flex items-center gap-2 font-mono text-xs tabular-telemetry">
          {completed ? (
            <span className="inline-flex items-center gap-1.5 text-[#10B981] font-semibold">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {blueprint.chaos.recoveryGuarantee}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-[#F59E0B]">
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              Streaming Failover Trace...
            </span>
          )}
        </div>
      </div>

      <div className="p-4 space-y-2.5 bg-[#060913] font-mono text-xs tabular-telemetry">
        {visibleSteps.map((step) => (
          <div
            key={`${blueprint.id}-${step.timestamp}`}
            className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-3 border-b border-[#1E293B]/60 pb-2.5 last:border-b-0 last:pb-0"
          >
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[#64748B] w-16">{step.timestamp}</span>
              <span
                className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold ${PHASE_STYLES[step.phase]}`}
              >
                {step.phase}
              </span>
            </div>
            <p className="text-[#CBD5E1] leading-relaxed">{step.message}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ChaosRecoveryLog({ blueprint, chaosMode }: ChaosRecoveryLogProps) {
  if (!chaosMode) {
    return null;
  }

  return <ChaosLogStream key={blueprint.id} blueprint={blueprint} />;
}
