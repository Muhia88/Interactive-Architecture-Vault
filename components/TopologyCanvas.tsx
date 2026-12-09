'use client';

import React, { useMemo, useSyncExternalStore } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  FileDown,
  Flame,
  RotateCcw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import type {
  ArchitectureEdge,
  ArchitectureNode,
  BlueprintDefinition,
  PortSide,
} from '@/data/blueprints';

const NODE_W = 172;
const NODE_H = 82;

function subscribeReducedMotion(callback: () => void) {
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

interface Point {
  x: number;
  y: number;
}

function getPortCoords(node: ArchitectureNode, side: PortSide): Point {
  switch (side) {
    case 'top':
      return { x: node.x + NODE_W / 2, y: node.y };
    case 'right':
      return { x: node.x + NODE_W, y: node.y + NODE_H / 2 };
    case 'bottom':
      return { x: node.x + NODE_W / 2, y: node.y + NODE_H };
    case 'left':
      return { x: node.x, y: node.y + NODE_H / 2 };
  }
}

function computeCubicPath(
  edge: ArchitectureEdge,
  fromNode: ArchitectureNode,
  toNode: ArchitectureNode
): { d: string; labelPos: Point } {
  const p0 = getPortCoords(fromNode, edge.fromPort);
  const p3 = getPortCoords(toNode, edge.toPort);

  let p1: Point;
  let p2: Point;

  if (edge.fromPort === 'right' && edge.toPort === 'left') {
    const dx = Math.max(40, Math.abs(p3.x - p0.x) * 0.45);
    p1 = { x: p0.x + dx, y: p0.y };
    p2 = { x: p3.x - dx, y: p3.y };
  } else if (edge.fromPort === 'bottom' && edge.toPort === 'top') {
    const dy = Math.max(36, Math.abs(p3.y - p0.y) * 0.48);
    p1 = { x: p0.x, y: p0.y + dy };
    p2 = { x: p3.x, y: p3.y - dy };
  } else if (edge.fromPort === 'bottom' && edge.toPort === 'bottom') {
    const archY = Math.max(p0.y, p3.y) + 128;
    p1 = { x: p0.x, y: archY };
    p2 = { x: p3.x, y: archY };
  } else if (edge.fromPort === 'right' && edge.toPort === 'bottom') {
    p1 = { x: p3.x, y: p0.y };
    p2 = { x: p3.x, y: p0.y - 36 };
  } else if (edge.fromPort === 'bottom' && edge.toPort === 'left') {
    p1 = { x: p0.x, y: p3.y };
    p2 = { x: p0.x + 24, y: p3.y };
  } else if (edge.fromPort === 'bottom' && edge.toPort === 'right') {
    p1 = { x: p0.x, y: p3.y };
    p2 = { x: p0.x - 24, y: p3.y };
  } else {
    const dx = Math.max(32, Math.abs(p3.x - p0.x) * 0.4);
    p1 = { x: p0.x + dx, y: p0.y };
    p2 = { x: p3.x - dx, y: p3.y };
  }

  const d = `M ${p0.x} ${p0.y} C ${p1.x} ${p1.y}, ${p2.x} ${p2.y}, ${p3.x} ${p3.y}`;
  const labelPos = {
    x: 0.125 * p0.x + 0.375 * p1.x + 0.375 * p2.x + 0.125 * p3.x,
    y: 0.125 * p0.y + 0.375 * p1.y + 0.375 * p2.y + 0.125 * p3.y,
  };

  return { d, labelPos };
}

interface TopologyCanvasProps {
  blueprint: BlueprintDefinition;
  selectedNodeId: string;
  chaosMode: boolean;
  onSelectNode: (nodeId: string) => void;
  onToggleChaos: () => void;
  onCopyLink: () => void;
  onPrintDossier: () => void;
  onOpenBookDemo: () => void;
}

export function TopologyCanvas({
  blueprint,
  selectedNodeId,
  chaosMode,
  onSelectNode,
  onToggleChaos,
  onCopyLink,
  onPrintDossier,
  onOpenBookDemo,
}: TopologyCanvasProps) {
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  const nodeMap = useMemo(() => {
    const map = new Map<string, ArchitectureNode>();
    for (const node of blueprint.nodes) {
      map.set(node.id, node);
    }
    return map;
  }, [blueprint.nodes]);

  const connectedNodeIds = useMemo(() => {
    const set = new Set<string>([selectedNodeId]);
    for (const edge of blueprint.edges) {
      if (edge.from === selectedNodeId) set.add(edge.to);
      if (edge.to === selectedNodeId) set.add(edge.from);
    }
    return set;
  }, [blueprint.edges, selectedNodeId]);

  const handleNodeKeyDown = (e: React.KeyboardEvent<SVGGElement>, nodeId: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectNode(nodeId);
    }
  };

  return (
    <section
      aria-label={`${blueprint.title} Interactive Topology`}
      className="rounded border border-[#1E293B] bg-[#0B1120] overflow-hidden"
    >
      {/* Canvas Command Bar */}
      <div className="border-b border-[#1E293B] px-4 py-4 sm:px-5 space-y-3 bg-[#0B1120]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#94A3B8]">
            <span className="font-mono font-semibold text-[#06B6D4] tabular-telemetry">
              {blueprint.code}
            </span>
            <span aria-hidden="true">·</span>
            <span>{blueprint.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-[#10B981] tabular-telemetry">
              {blueprint.heroBenchmarks.map((b) => `${b.label}: ${b.value}`).join(' · ')}
            </span>
          </div>
          <h2 className="mt-1.5 text-base sm:text-lg font-semibold tracking-tight text-[#F8FAFC]">
            {blueprint.title}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <button
            type="button"
            onClick={onToggleChaos}
            aria-pressed={chaosMode}
            className={`inline-flex items-center gap-2 rounded px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] ${
              chaosMode
                ? 'bg-[#EF4444]/15 text-[#FCA5A5] border border-[#EF4444]/70 hover:bg-[#EF4444]/25'
                : 'bg-[#F59E0B]/10 text-[#FCD34D] border border-[#F59E0B]/50 hover:bg-[#F59E0B]/20'
            }`}
          >
            {chaosMode ? (
              <>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset Chaos Mode
              </>
            ) : (
              <>
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                Simulate Outage / Chaos Mode
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onCopyLink}
            className="inline-flex items-center gap-1.5 rounded border border-[#1E293B] bg-[#060913] px-3 py-2 text-xs font-medium text-[#CBD5E1] hover:border-[#334155] hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
          >
            <Copy className="h-3.5 w-3.5 text-[#06B6D4]" aria-hidden="true" />
            Copy Blueprint Link
          </button>

          <button
            type="button"
            onClick={onPrintDossier}
            className="inline-flex items-center gap-1.5 rounded border border-[#1E293B] bg-[#060913] px-3 py-2 text-xs font-medium text-[#CBD5E1] hover:border-[#334155] hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
          >
            <FileDown className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
            Download CTO Spec Sheet (PDF)
          </button>

          <button
            type="button"
            onClick={onOpenBookDemo}
            className="inline-flex items-center gap-1.5 rounded border border-[#06B6D4]/40 bg-[#06B6D4]/10 px-3 py-2 text-xs font-semibold text-[#67E8F9] hover:bg-[#06B6D4]/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Request Custom Architecture
          </button>
        </div>
      </div>

      {/* Quick Step Selector Bar (Mobile & Keyboard Friendly) */}
      <div className="border-b border-[#1E293B] bg-[#080D1A] px-4 py-2 flex items-center gap-1.5 overflow-x-auto">
        <span className="text-[11px] font-mono text-[#64748B] mr-1 whitespace-nowrap shrink-0">
          Inspect Node:
        </span>
        {blueprint.nodes.map((node) => {
          const isSelected = node.id === selectedNodeId;
          const isFaulted = chaosMode && blueprint.chaos.impactedNodeId === node.id;
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => onSelectNode(node.id)}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] ${
                isFaulted
                  ? 'bg-[#EF4444]/15 text-[#FCA5A5] border border-[#EF4444]/60'
                  : isSelected
                    ? 'bg-[#06B6D4]/15 text-[#67E8F9] border border-[#06B6D4]/60'
                    : 'text-[#94A3B8] border border-transparent hover:border-[#1E293B] hover:text-[#F8FAFC]'
              }`}
            >
              <span className="font-mono mr-1 opacity-75 tabular-telemetry">
                {node.stepNumber}.
              </span>
              {node.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Chaos Banner when active */}
      {chaosMode && (
        <div
          role="status"
          className="border-b border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
        >
          <div className="flex items-center gap-2 text-[#FECACA]">
            <ShieldAlert className="h-4 w-4 text-[#EF4444] shrink-0" aria-hidden="true" />
            <span className="font-semibold">Chaos Simulation Active:</span>
            <span>{blueprint.chaos.scenarioTitle}</span>
          </div>
          <div className="inline-flex items-center gap-1.5 font-mono text-[#10B981] tabular-telemetry">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{blueprint.chaos.recoveryGuarantee}</span>
          </div>
        </div>
      )}

      {/* SVG Diagram Viewport */}
      <div className="blueprint-grid relative overflow-x-auto">
        <div className="min-w-[760px] p-3 sm:p-5">
          <svg
            viewBox="0 0 960 390"
            className="w-full h-auto select-none block"
            role="img"
            aria-label={`System architecture topology diagram for ${blueprint.title}`}
          >
            <defs>
              <marker
                id="arrow-cyan"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#06B6D4" />
              </marker>
              <marker
                id="arrow-indigo"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#6366F1" />
              </marker>
              <marker
                id="arrow-amber"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#F59E0B" />
              </marker>
              <marker
                id="arrow-crimson"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#EF4444" />
              </marker>
              <marker
                id="arrow-slate"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#475569" />
              </marker>
            </defs>

            {/* Layer Zone Guides */}
            <g opacity="0.55">
              <text
                x="32"
                y="42"
                fill="#64748B"
                fontSize="10"
                fontFamily="var(--font-jetbrains-mono), monospace"
                letterSpacing="0.08em"
              >
                PRIMARY EXECUTION &amp; DATA PATH
              </text>
              <text
                x="32"
                y="224"
                fill="#64748B"
                fontSize="10"
                fontFamily="var(--font-jetbrains-mono), monospace"
                letterSpacing="0.08em"
              >
                RESILIENCE, SIDECAR &amp; FAILOVER LAYER
              </text>
            </g>

            {/* Edges */}
            {blueprint.edges.map((edge) => {
              const fromNode = nodeMap.get(edge.from);
              const toNode = nodeMap.get(edge.to);
              if (!fromNode || !toNode) return null;

              const { d, labelPos } = computeCubicPath(edge, fromNode, toNode);
              const isDegraded = chaosMode && blueprint.chaos.degradedEdgeIds.includes(edge.id);
              const isActivatedFailover =
                chaosMode && blueprint.chaos.activatedEdgeIds.includes(edge.id);
              const isTouchingSelected =
                edge.from === selectedNodeId || edge.to === selectedNodeId;

              let strokeColor = '#334155';
              let markerEnd = 'url(#arrow-slate)';
              let strokeDasharray: string | undefined = undefined;
              let strokeWidth = 1.75;
              let showPulse = false;
              let pulseColor = '#06B6D4';

              if (isDegraded) {
                strokeColor = '#EF4444';
                markerEnd = 'url(#arrow-crimson)';
                strokeDasharray = '6 4';
                strokeWidth = 2.2;
                showPulse = false;
              } else if (isActivatedFailover) {
                strokeColor = '#F59E0B';
                markerEnd = 'url(#arrow-amber)';
                strokeWidth = 2.4;
                showPulse = true;
                pulseColor = '#06B6D4';
              } else if (edge.kind === 'primary') {
                strokeColor = isTouchingSelected ? '#06B6D4' : '#0E7490';
                markerEnd = isTouchingSelected ? 'url(#arrow-cyan)' : 'url(#arrow-cyan)';
                strokeWidth = isTouchingSelected ? 2.25 : 1.75;
                showPulse = true;
                pulseColor = '#06B6D4';
              } else if (edge.kind === 'sidecar') {
                strokeColor = '#6366F1';
                markerEnd = 'url(#arrow-indigo)';
                strokeDasharray = '5 4';
                strokeWidth = isTouchingSelected ? 2.1 : 1.65;
                showPulse = true;
                pulseColor = '#818CF8';
              } else {
                strokeColor = isTouchingSelected ? '#F59E0B' : '#475569';
                markerEnd = isTouchingSelected ? 'url(#arrow-amber)' : 'url(#arrow-slate)';
                strokeDasharray = '4 4';
                strokeWidth = isTouchingSelected ? 2 : 1.5;
                showPulse = false;
              }

              const edgeOpacity =
                chaosMode || isTouchingSelected || edge.kind === 'primary' ? 1 : 0.35;

              const activeLabel =
                chaosMode && edge.chaosLabel ? edge.chaosLabel : edge.label;

              return (
                <g key={edge.id} style={{ opacity: edgeOpacity }}>
                  <path
                    d={d}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                    strokeDasharray={strokeDasharray}
                    markerEnd={markerEnd}
                  />

                  {showPulse && !reducedMotion && (
                    <circle r="3.6" fill={pulseColor}>
                      <animateMotion dur="2.2s" repeatCount="indefinite" path={d} />
                    </circle>
                  )}

                  {/* Edge Label Pill */}
                  <g transform={`translate(${labelPos.x}, ${labelPos.y})`}>
                    <rect
                      x="-58"
                      y="-10"
                      width="116"
                      height="20"
                      rx="3"
                      fill="#060913"
                      stroke={
                        isDegraded
                          ? '#EF4444'
                          : isActivatedFailover
                            ? '#F59E0B'
                            : '#1E293B'
                      }
                      strokeWidth="1"
                    />
                    <text
                      x="0"
                      y="3.5"
                      textAnchor="middle"
                      fill={
                        isDegraded
                          ? '#FCA5A5'
                          : isActivatedFailover
                            ? '#FCD34D'
                            : '#94A3B8'
                      }
                      fontSize="9.5"
                      fontFamily="var(--font-jetbrains-mono), monospace"
                    >
                      {activeLabel}
                    </text>
                  </g>
                </g>
              );
            })}

            {/* Nodes */}
            {blueprint.nodes.map((node) => {
              const isSelected = node.id === selectedNodeId;
              const isConnected = connectedNodeIds.has(node.id);
              const isFaulted = chaosMode && blueprint.chaos.impactedNodeId === node.id;

              const nodeOpacity = chaosMode || isConnected ? 1 : 0.34;

              let borderColor = '#1E293B';
              let fillColor = '#0B1120';
              if (isFaulted) {
                borderColor = '#EF4444';
                fillColor = '#1A0B10';
              } else if (isSelected) {
                borderColor = '#06B6D4';
                fillColor = '#0C192C';
              } else if (isConnected) {
                borderColor = '#334155';
              }

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={() => onSelectNode(node.id)}
                  onKeyDown={(e) => handleNodeKeyDown(e, node.id)}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  aria-label={`Inspect ${node.name}, ${node.layer}, ${node.latencyTag}`}
                  style={{ opacity: nodeOpacity, cursor: 'pointer' }}
                  className="focus:outline-none"
                >
                  {/* Fault Halo */}
                  {isFaulted && (
                    <rect
                      x="-4"
                      y="-4"
                      width={NODE_W + 8}
                      height={NODE_H + 8}
                      rx="6"
                      fill="none"
                      stroke="#EF4444"
                      className="animate-fault-ring"
                    />
                  )}

                  {/* Selected Halo */}
                  {isSelected && !isFaulted && (
                    <rect
                      x="-3"
                      y="-3"
                      width={NODE_W + 6}
                      height={NODE_H + 6}
                      rx="6"
                      fill="none"
                      stroke="#06B6D4"
                      strokeOpacity="0.45"
                      strokeWidth="1.5"
                    />
                  )}

                  {/* Node Card Body */}
                  <rect
                    width={NODE_W}
                    height={NODE_H}
                    rx="4"
                    fill={fillColor}
                    stroke={borderColor}
                    strokeWidth={isSelected || isFaulted ? '1.8' : '1.1'}
                  />

                  {/* Top Metadata Row */}
                  <text
                    x="12"
                    y="20"
                    fill={isFaulted ? '#FCA5A5' : isSelected ? '#22D3EE' : '#64748B'}
                    fontSize="9.5"
                    fontWeight="600"
                    fontFamily="var(--font-jetbrains-mono), monospace"
                  >
                    0{node.stepNumber} · {node.layer.toUpperCase()}
                  </text>

                  {/* Node Title */}
                  <text
                    x="12"
                    y="41"
                    fill="#F8FAFC"
                    fontSize="12.5"
                    fontWeight="600"
                    fontFamily="var(--font-plus-jakarta), sans-serif"
                  >
                    {node.shortLabel}
                  </text>

                  {/* Bottom Latency / Fault Tag */}
                  {isFaulted ? (
                    <g transform="translate(12, 53)">
                      <rect
                        width={NODE_W - 24}
                        height="19"
                        rx="3"
                        fill="#EF4444"
                        fillOpacity="0.2"
                        stroke="#EF4444"
                        strokeOpacity="0.7"
                        strokeWidth="0.9"
                      />
                      <text
                        x={(NODE_W - 24) / 2}
                        y="12.5"
                        textAnchor="middle"
                        fill="#FCA5A5"
                        fontSize="9"
                        fontWeight="700"
                        fontFamily="var(--font-jetbrains-mono), monospace"
                      >
                        {blueprint.chaos.impactedBadge}
                      </text>
                    </g>
                  ) : (
                    <g transform="translate(12, 56)">
                      <text
                        x="0"
                        y="11"
                        fill="#10B981"
                        fontSize="10.5"
                        fontWeight="600"
                        fontFamily="var(--font-jetbrains-mono), monospace"
                      >
                        {node.latencyTag}
                      </text>
                      <text
                        x={NODE_W - 24}
                        y="11"
                        textAnchor="end"
                        fill={isSelected ? '#67E8F9' : '#64748B'}
                        fontSize="9.5"
                        fontFamily="var(--font-jetbrains-mono), monospace"
                      >
                        {isSelected ? 'INSPECTING' : 'INSPECT ->'}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Diagram Legend Bar */}
        <div className="border-t border-[#1E293B] bg-[#060913]/90 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#94A3B8]">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 bg-[#06B6D4] inline-block" aria-hidden="true" />
              Primary Data Flow
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-0.5 w-4 border-t border-dashed border-[#6366F1] inline-block"
                aria-hidden="true"
              />
              Orchestration / Sidecar
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 bg-[#F59E0B] inline-block" aria-hidden="true" />
              Chaos Failover / Replay
            </span>
            <span className="inline-flex items-center gap-1.5">
              <AlertTriangle className="h-3 w-3 text-[#EF4444]" aria-hidden="true" />
              Simulated Outage
            </span>
          </div>
          <span className="font-mono text-[#64748B] sm:hidden">
            Swipe diagram horizontally or use node bar above
          </span>
          <span className="font-mono text-[#64748B] hidden sm:inline">
            Click any node or press Tab + Enter to inspect wire contract
          </span>
        </div>
      </div>
    </section>
  );
}
