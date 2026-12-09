'use client';

import React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { BlueprintDefinition } from '@/data/blueprints';

interface SlaAndComparisonSectionProps {
  blueprint: BlueprintDefinition;
}

export function SlaAndComparisonSection({ blueprint }: SlaAndComparisonSectionProps) {
  return (
    <div className="mt-8 space-y-8">
      {/* 4-Card SLA Benchmark Strip */}
      <section aria-label="Production SLA Telemetry Benchmarks">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <h2 className="text-base sm:text-lg font-semibold tracking-tight text-[#F8FAFC]">
            Production SLA Benchmarks — {blueprint.shortTitle}
          </h2>
          <p className="text-xs text-[#94A3B8] font-mono tabular-telemetry">
            Measured under sustained enterprise production load · {blueprint.code}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {blueprint.slaCards.map((card) => (
            <div
              key={card.label}
              className="rounded border border-[#1E293B] bg-[#0B1120] p-4 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-[#94A3B8] font-medium">{card.label}</span>
                <span className="font-mono text-[11px] font-semibold text-[#10B981] tabular-telemetry">
                  {card.guarantee}
                </span>
              </div>
              <div className="mt-3 font-mono text-2xl sm:text-3xl font-bold tracking-tight text-[#F8FAFC] tabular-telemetry">
                {card.value}
              </div>
              <p className="mt-1.5 text-xs text-[#64748B] leading-snug">
                {card.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Fragmented Legacy Monolith vs. Infinira Reference Blueprint Matrix */}
      <section
        aria-label="Legacy Monolith vs. Infinira Reference Blueprint Matrix"
        className="rounded border border-[#1E293B] bg-[#0B1120] overflow-hidden"
      >
        <div className="border-b border-[#1E293B] px-5 py-4 bg-[#080D1A] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-semibold tracking-tight text-[#F8FAFC]">
              Fragmented Legacy Architecture vs. Infinira Reference Blueprint
            </h2>
            <p className="mt-0.5 text-xs text-[#94A3B8]">
              Side-by-side operational comparison for {blueprint.title}
            </p>
          </div>
          <span className="font-mono text-xs text-[#06B6D4] tabular-telemetry">
            6 Architectural Guarantees
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[#1E293B] bg-[#060913] text-xs font-semibold text-[#94A3B8]">
                <th scope="col" className="py-3 px-5 w-1/5">
                  Dimension
                </th>
                <th scope="col" className="py-3 px-5 w-2/5 text-[#FCA5A5]">
                  Fragmented Legacy Architecture
                </th>
                <th scope="col" className="py-3 px-5 w-2/5 text-[#67E8F9]">
                  Infinira Reference Blueprint ({blueprint.code})
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E293B] text-sm">
              {blueprint.comparisonRows.map((row) => (
                <tr
                  key={row.dimension}
                  className="hover:bg-[#060913]/60 transition-colors"
                >
                  <td className="py-3.5 px-5 font-medium text-[#F8FAFC] align-top">
                    {row.dimension}
                  </td>
                  <td className="py-3.5 px-5 text-[#94A3B8] align-top">
                    <div className="flex items-start gap-2.5">
                      <XCircle
                        className="h-4 w-4 text-[#EF4444] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span className="leading-relaxed">{row.legacy}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-5 text-[#E2E8F0] align-top bg-[#06B6D4]/[0.03]">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="h-4 w-4 text-[#10B981] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span className="leading-relaxed">{row.infinira}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
