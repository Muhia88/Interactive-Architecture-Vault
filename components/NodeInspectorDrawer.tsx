'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Cpu,
  Gauge,
  Layers,
} from 'lucide-react';
import type { ArchitectureNode, BlueprintDefinition } from '@/data/blueprints';

interface NodeInspectorDrawerProps {
  blueprint: BlueprintDefinition;
  node: ArchitectureNode;
  chaosMode: boolean;
  onSelectNode: (nodeId: string) => void;
}

export function NodeInspectorDrawer({
  blueprint,
  node,
  chaosMode,
  onSelectNode,
}: NodeInspectorDrawerProps) {
  const [copiedPayload, setCopiedPayload] = useState(false);

  const isFaulted = chaosMode && blueprint.chaos.impactedNodeId === node.id;

  const { upstreamNodes, downstreamNodes } = useMemo(() => {
    const nodeLookup = new Map(blueprint.nodes.map((n) => [n.id, n]));
    const up: ArchitectureNode[] = [];
    const down: ArchitectureNode[] = [];

    for (const edge of blueprint.edges) {
      if (edge.to === node.id) {
        const src = nodeLookup.get(edge.from);
        if (src && !up.some((n) => n.id === src.id)) up.push(src);
      }
      if (edge.from === node.id) {
        const dst = nodeLookup.get(edge.to);
        if (dst && !down.some((n) => n.id === dst.id)) down.push(dst);
      }
    }

    return { upstreamNodes: up, downstreamNodes: down };
  }, [blueprint.edges, blueprint.nodes, node.id]);

  const activePayload = isFaulted ? blueprint.chaos.faultPayload : node.wirePayload;
  const formattedJson = useMemo(
    () => JSON.stringify(activePayload, null, 2),
    [activePayload]
  );

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(formattedJson);
      setCopiedPayload(true);
      window.setTimeout(() => setCopiedPayload(false), 1800);
    } catch {
      setCopiedPayload(false);
    }
  };

  return (
    <aside
      aria-label="Node Specification Inspector"
      className="rounded border border-[#1E293B] bg-[#0B1120] flex flex-col h-full"
    >
      {/* Inspector Header */}
      <div className="border-b border-[#1E293B] px-5 py-4 bg-[#080D1A]">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#94A3B8]">
          <div className="flex items-center gap-2 font-mono tabular-telemetry">
            <span className="text-[#06B6D4] font-semibold">
              NODE 0{node.stepNumber}
            </span>
            <span aria-hidden="true">/</span>
            <span>{node.layer}</span>
          </div>
          {isFaulted ? (
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#FCA5A5] tabular-telemetry">
              <AlertOctagon className="h-3.5 w-3.5 text-[#EF4444]" aria-hidden="true" />
              {blueprint.chaos.impactedBadge}
            </span>
          ) : (
            <span className="font-mono text-[11px] font-semibold text-[#10B981] tabular-telemetry">
              Budget: {node.latencyTag}
            </span>
          )}
        </div>

        <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-[#F8FAFC]">
          {node.name}
        </h3>

        {/* Upstream / Downstream Jump Links */}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          {upstreamNodes.map((up) => (
            <button
              key={up.id}
              type="button"
              onClick={() => onSelectNode(up.id)}
              className="inline-flex items-center gap-1 rounded border border-[#1E293B] bg-[#060913] px-2 py-1 text-[#94A3B8] hover:border-[#06B6D4]/50 hover:text-[#F8FAFC] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
            >
              <ArrowLeft className="h-3 w-3 text-[#64748B]" aria-hidden="true" />
              <span>{up.shortLabel}</span>
            </button>
          ))}
          {downstreamNodes.map((down) => (
            <button
              key={down.id}
              type="button"
              onClick={() => onSelectNode(down.id)}
              className="inline-flex items-center gap-1 rounded border border-[#1E293B] bg-[#060913] px-2 py-1 text-[#94A3B8] hover:border-[#06B6D4]/50 hover:text-[#F8FAFC] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
            >
              <span>{down.shortLabel}</span>
              <ArrowRight className="h-3 w-3 text-[#06B6D4]" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>

      {/* Inspector Specification Sections */}
      <div className="p-5 space-y-5 flex-1">
        {/* 1. Architectural Role & Responsibility */}
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#CBD5E1] mb-1.5">
            <Layers className="h-3.5 w-3.5 text-[#06B6D4]" aria-hidden="true" />
            <h4>Architectural Role &amp; Responsibility</h4>
          </div>
          <p className="text-sm text-[#94A3B8] leading-relaxed">{node.role}</p>
        </div>

        {/* 2. Latency Budget & Scaling Mechanics */}
        <div className="border-t border-[#1E293B] pt-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#CBD5E1] mb-1.5">
            <Gauge className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
            <h4>Latency Budget &amp; Scaling Mechanics</h4>
          </div>
          <p className="font-mono text-xs text-[#67E8F9] tabular-telemetry mb-1.5">
            {node.latencyBudget}
          </p>
          <p className="text-sm text-[#94A3B8] leading-relaxed">
            {node.scalingMechanics}
          </p>
        </div>

        {/* 3. Recommended Reference Stack */}
        <div className="border-t border-[#1E293B] pt-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#CBD5E1] mb-2">
            <Cpu className="h-3.5 w-3.5 text-[#6366F1]" aria-hidden="true" />
            <h4>Recommended Reference Stack</h4>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {node.referenceStack.map((tech) => (
              <div
                key={tech}
                className="rounded border border-[#1E293B] bg-[#060913] px-2.5 py-1.5 font-mono text-xs text-[#E2E8F0] truncate"
                title={tech}
              >
                {tech}
              </div>
            ))}
          </div>
        </div>

        {/* 4. Sample Wire Event Payload */}
        <div className="border-t border-[#1E293B] pt-4">
          <div className="flex items-center justify-between gap-2 mb-2">
            <h4 className="text-xs font-semibold text-[#CBD5E1]">
              {isFaulted
                ? 'Simulated Fault Telemetry Payload (JSON)'
                : 'Sample Wire Event Payload (JSON)'}
            </h4>
            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex items-center gap-1 rounded border border-[#1E293B] bg-[#060913] px-2 py-1 font-mono text-[11px] text-[#94A3B8] hover:border-[#334155] hover:text-[#F8FAFC] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
            >
              {copiedPayload ? (
                <>
                  <Check className="h-3 w-3 text-[#10B981]" aria-hidden="true" />
                  <span className="text-[#10B981]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  <span>Copy JSON</span>
                </>
              )}
            </button>
          </div>
          <pre
            className={`rounded border p-3 overflow-x-auto font-mono text-xs leading-relaxed tabular-telemetry ${
              isFaulted
                ? 'border-[#EF4444]/50 bg-[#14080C] text-[#FECACA]'
                : 'border-[#1E293B] bg-[#060913] text-[#A5F3FC]'
            }`}
          >
            <code>{formattedJson}</code>
          </pre>
        </div>
      </div>
    </aside>
  );
}
