'use client';

import React from 'react';
import type { BlueprintDefinition } from '@/data/blueprints';

interface PrintCtoDossierProps {
  blueprint: BlueprintDefinition;
}

export function PrintCtoDossier({ blueprint }: PrintCtoDossierProps) {
  return (
    <article
      aria-label="Printable Infinira Reference Architecture Specification"
      className="print-only hidden bg-white text-slate-900 p-0 font-sans"
    >
      {/* Dossier Header */}
      <header className="border-b-2 border-slate-900 pb-4 mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
            Infinira Reference Architecture Specification · {blueprint.code}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">
            {blueprint.title}
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            The Infinite Era — Digitalizing Systems. Innervating Worlds.
          </p>
        </div>
        <div className="text-right font-mono text-[10px] text-slate-600 shrink-0">
          <div className="font-semibold text-slate-900">https://infinira.org/</div>
          <div>hello@infinira.org</div>
          <div>Category: {blueprint.category}</div>
        </div>
      </header>

      {/* Executive Summary */}
      <section className="mb-5">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
          1. Executive Architectural Thesis
        </h2>
        <p className="text-sm leading-relaxed text-slate-800">{blueprint.thesis}</p>
      </section>

      {/* SLA Benchmark Grid */}
      <section className="mb-6">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
          2. Production SLA &amp; Delivery Benchmarks
        </h2>
        <div className="grid grid-cols-4 gap-3">
          {blueprint.slaCards.map((card) => (
            <div
              key={card.label}
              className="border border-slate-300 rounded p-2.5 bg-slate-50"
            >
              <div className="text-[10px] font-semibold text-slate-500">
                {card.label}
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-slate-950 tabular-telemetry">
                {card.value}
              </div>
              <div className="text-[10px] text-slate-600 mt-0.5">{card.guarantee}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 5-Node Topology Specification Table */}
      <section className="mb-6">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
          3. Component Topology &amp; Latency Budgets
        </h2>
        <table className="w-full border-collapse border border-slate-300 text-xs">
          <thead>
            <tr className="bg-slate-100 text-left text-slate-800">
              <th className="border border-slate-300 px-2.5 py-2 w-1/5">
                Node &amp; Layer
              </th>
              <th className="border border-slate-300 px-2.5 py-2 w-2/5">
                Role &amp; Scaling Mechanics
              </th>
              <th className="border border-slate-300 px-2.5 py-2 w-1/5">
                Latency Budget
              </th>
              <th className="border border-slate-300 px-2.5 py-2 w-1/5">
                Reference Stack
              </th>
            </tr>
          </thead>
          <tbody>
            {blueprint.nodes.map((node) => (
              <tr key={node.id} className="align-top">
                <td className="border border-slate-300 px-2.5 py-2">
                  <div className="font-mono text-[10px] text-slate-500">
                    0{node.stepNumber} · {node.layer}
                  </div>
                  <div className="font-semibold text-slate-950 mt-0.5">
                    {node.name}
                  </div>
                </td>
                <td className="border border-slate-300 px-2.5 py-2 text-slate-700 leading-snug">
                  <p>{node.role}</p>
                  <p className="mt-1 text-slate-600">{node.scalingMechanics}</p>
                </td>
                <td className="border border-slate-300 px-2.5 py-2 font-mono text-[11px] text-slate-800 tabular-telemetry">
                  <div className="font-semibold">{node.latencyTag}</div>
                  <div className="text-[10px] text-slate-600 mt-1">
                    {node.latencyBudget}
                  </div>
                </td>
                <td className="border border-slate-300 px-2.5 py-2 font-mono text-[10px] text-slate-800">
                  {node.referenceStack.join(' · ')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Chaos Failover Proof */}
      <section className="mb-6">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
          4. Failure-Recovery Guarantee ({blueprint.chaos.recoveryGuarantee})
        </h2>
        <p className="text-xs font-semibold text-slate-800 mb-2">
          Verified Fault Scenario: {blueprint.chaos.scenarioTitle}
        </p>
        <div className="border border-slate-300 rounded p-2.5 bg-slate-50 space-y-1 font-mono text-[10.5px] text-slate-800 tabular-telemetry">
          {blueprint.chaos.steps.map((step) => (
            <div key={step.timestamp}>
              <span className="font-bold">[{step.timestamp} · {step.phase}]</span>{' '}
              <span>{step.message}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Legacy vs Infinira Comparison */}
      <section className="mb-6">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
          5. Legacy Architecture vs. Infinira Reference Blueprint
        </h2>
        <table className="w-full border-collapse border border-slate-300 text-xs">
          <thead>
            <tr className="bg-slate-100 text-left text-slate-800">
              <th className="border border-slate-300 px-2.5 py-1.5 w-1/5">
                Dimension
              </th>
              <th className="border border-slate-300 px-2.5 py-1.5 w-2/5">
                Fragmented Legacy Monolith
              </th>
              <th className="border border-slate-300 px-2.5 py-1.5 w-2/5">
                Infinira Blueprint
              </th>
            </tr>
          </thead>
          <tbody>
            {blueprint.comparisonRows.map((row) => (
              <tr key={row.dimension} className="align-top">
                <td className="border border-slate-300 px-2.5 py-1.5 font-semibold text-slate-900">
                  {row.dimension}
                </td>
                <td className="border border-slate-300 px-2.5 py-1.5 text-slate-600">
                  {row.legacy}
                </td>
                <td className="border border-slate-300 px-2.5 py-1.5 text-slate-900 font-medium">
                  {row.infinira}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Print Footer */}
      <footer className="border-t border-slate-300 pt-3 flex items-center justify-between text-[10px] text-slate-600">
        <span>
          Schedule a custom Architecture Review: https://infinira.org/ · hello@infinira.org
        </span>
        <span className="font-mono">
          Deep-Link: https://infinira.org/blueprints?bp={blueprint.id}
        </span>
      </footer>
    </article>
  );
}
