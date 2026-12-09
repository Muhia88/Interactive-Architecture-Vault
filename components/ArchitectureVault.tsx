'use client';

import React, { useCallback, useMemo, useState, useSyncExternalStore } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { BLUEPRINTS, BLUEPRINT_MAP, type BlueprintDefinition } from '@/data/blueprints';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { TopologyCanvas } from '@/components/TopologyCanvas';
import { ChaosRecoveryLog } from '@/components/ChaosRecoveryLog';
import { NodeInspectorDrawer } from '@/components/NodeInspectorDrawer';
import { SlaAndComparisonSection } from '@/components/SlaAndComparisonSection';
import { PrintCtoDossier } from '@/components/PrintCtoDossier';
import { BookDemoModal } from '@/components/BookDemoModal';

const URL_CHANGE_EVENT = 'infinira-vault-url-change';
const DEFAULT_QUERY = '?bp=erp-sync&node=legacy-cdc&chaos=0';

function isValidBlueprintId(id: string | null): id is BlueprintDefinition['id'] {
  return (
    id === 'erp-sync' ||
    id === 'payment-ledger' ||
    id === 'ai-orchestrator' ||
    id === 'inventory-mesh'
  );
}

function subscribeUrlSearch(callback: () => void) {
  window.addEventListener('popstate', callback);
  window.addEventListener(URL_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener('popstate', callback);
    window.removeEventListener(URL_CHANGE_EVENT, callback);
  };
}

function getUrlSearchSnapshot() {
  return window.location.search || DEFAULT_QUERY;
}

function getUrlSearchServerSnapshot() {
  return DEFAULT_QUERY;
}

export function ArchitectureVault() {
  const searchString = useSyncExternalStore(
    subscribeUrlSearch,
    getUrlSearchSnapshot,
    getUrlSearchServerSnapshot
  );

  const { activeBlueprintId, selectedNodeId, chaosMode } = useMemo(() => {
    const params = new URLSearchParams(searchString);
    const bpParam = params.get('bp');
    const nodeParam = params.get('node');
    const chaosParam = params.get('chaos');

    const resolvedBpId: BlueprintDefinition['id'] = isValidBlueprintId(bpParam)
      ? bpParam
      : 'erp-sync';
    const bp = BLUEPRINT_MAP[resolvedBpId];
    const resolvedNode =
      bp.nodes.find((n) => n.id === nodeParam)?.id ?? bp.nodes[0].id;

    return {
      activeBlueprintId: resolvedBpId,
      selectedNodeId: resolvedNode,
      chaosMode: chaosParam === '1',
    };
  }, [searchString]);

  const [demoModalOpen, setDemoModalOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const activeBlueprint = BLUEPRINT_MAP[activeBlueprintId];

  const selectedNode = useMemo(() => {
    return (
      activeBlueprint.nodes.find((n) => n.id === selectedNodeId) ??
      activeBlueprint.nodes[0]
    );
  }, [activeBlueprint, selectedNodeId]);

  const updateUrlParams = useCallback(
    (nextBp: BlueprintDefinition['id'], nextNode: string, nextChaos: boolean) => {
      const params = new URLSearchParams(window.location.search);
      params.set('bp', nextBp);
      params.set('node', nextNode);
      params.set('chaos', nextChaos ? '1' : '0');
      const nextUrl = `${window.location.pathname}?${params.toString()}`;
      window.history.replaceState(null, '', nextUrl);
      window.dispatchEvent(new Event(URL_CHANGE_EVENT));
    },
    []
  );

  const handleSelectBlueprint = (id: BlueprintDefinition['id']) => {
    const nextBp = BLUEPRINT_MAP[id];
    updateUrlParams(id, nextBp.nodes[0].id, false);
  };

  const handleSelectNode = (nodeId: string) => {
    updateUrlParams(activeBlueprintId, nodeId, chaosMode);
  };

  const handleToggleChaos = () => {
    updateUrlParams(activeBlueprintId, selectedNode.id, !chaosMode);
  };

  const handleCopyDeepLink = async () => {
    try {
      const params = new URLSearchParams(window.location.search);
      params.set('bp', activeBlueprintId);
      params.set('node', selectedNode.id);
      params.set('chaos', chaosMode ? '1' : '0');
      const shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
      await navigator.clipboard.writeText(shareUrl);
      setToastMessage(
        `Deep-link copied: ${activeBlueprint.code} (${selectedNode.shortLabel})`
      );
      window.setTimeout(() => setToastMessage(null), 2600);
    } catch {
      setToastMessage('Copy failed — copy URL from your browser address bar.');
      window.setTimeout(() => setToastMessage(null), 2600);
    }
  };

  const handlePrintDossier = () => {
    window.print();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#060913] text-[#F8FAFC] overflow-x-clip">
      <Navbar onOpenBookDemo={() => setDemoModalOpen(true)} />

      <main className="no-print flex-1 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-8 pb-10 min-w-0">
        {/* Hero Header */}
        <section className="mb-7 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl min-w-0">
            <p className="font-mono text-xs text-[#06B6D4] tracking-wide">
              Infinira Engineering Vault · Production Reference Topologies
            </p>
            <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#F8FAFC] text-balance">
              Walk Through Enterprise Systems Before They Are Built
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-[#94A3B8] leading-relaxed max-w-2xl">
              Inspect production-hardened system topologies, p99 latency budgets, and wire
              contracts node by node. Inject live failover faults to verify zero-data-loss
              resilience or export a CTO specification brief.
            </p>
          </div>

          <div className="text-xs text-[#94A3B8] font-mono tabular-telemetry lg:text-right shrink-0">
            <div className="text-[#F8FAFC] font-semibold">
              4 Reference Blueprints · 20 Inspected Nodes
            </div>
            <div className="text-[#64748B] mt-0.5">
              Zero-Mock SVG Topology · Deterministic Chaos Replay
            </div>
          </div>
        </section>

        {/* Top 4-Blueprint Architecture Switcher */}
        <section aria-label="Architecture Blueprint Switcher" className="mb-5">
          <div
            role="tablist"
            aria-label="Select Reference Architecture"
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5"
          >
            {BLUEPRINTS.map((bp) => {
              const isActive = bp.id === activeBlueprintId;
              return (
                <button
                  key={bp.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectBlueprint(bp.id)}
                  className={`min-w-0 overflow-hidden text-left rounded border p-3.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] ${
                    isActive
                      ? 'border-[#06B6D4] bg-[#0C192C]'
                      : 'border-[#1E293B] bg-[#0B1120] hover:border-[#334155]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs min-w-0">
                    <span
                      className={`font-mono font-semibold tabular-telemetry truncate ${
                        isActive ? 'text-[#06B6D4]' : 'text-[#64748B]'
                      }`}
                    >
                      {bp.code} · {bp.category}
                    </span>
                    <span className="font-mono text-[11px] text-[#10B981] tabular-telemetry shrink-0">
                      {bp.heroBenchmarks[0].value}
                    </span>
                  </div>
                  <div className="mt-1.5 text-sm font-semibold text-[#F8FAFC] truncate">
                    {bp.title}
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-[#94A3B8] tabular-telemetry truncate">
                    {bp.heroBenchmarks.map((b) => `${b.label}: ${b.value}`).join(' · ')}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Main Interactive Command Center Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Columns: SVG Topology + Chaos Recovery Log */}
          <div className="lg:col-span-7 xl:col-span-8 min-w-0">
            <TopologyCanvas
              blueprint={activeBlueprint}
              selectedNodeId={selectedNode.id}
              chaosMode={chaosMode}
              onSelectNode={handleSelectNode}
              onToggleChaos={handleToggleChaos}
              onCopyLink={handleCopyDeepLink}
              onPrintDossier={handlePrintDossier}
              onOpenBookDemo={() => setDemoModalOpen(true)}
            />
            <ChaosRecoveryLog blueprint={activeBlueprint} chaosMode={chaosMode} />
          </div>

          {/* Right Columns: Node Specification Drawer */}
          <div className="lg:col-span-5 xl:col-span-4 min-w-0 lg:sticky lg:top-20">
            <NodeInspectorDrawer
              blueprint={activeBlueprint}
              node={selectedNode}
              chaosMode={chaosMode}
              onSelectNode={handleSelectNode}
            />
          </div>
        </div>

        {/* SLA Benchmark Strip & Legacy vs Infinira Matrix */}
        <SlaAndComparisonSection blueprint={activeBlueprint} />
      </main>

      <Footer />

      {/* Printable CTO Dossier (Hidden on Screen, Rendered Cleanly on @media print) */}
      <PrintCtoDossier blueprint={activeBlueprint} />

      {/* Context-Aware Book Demo Modal */}
      <BookDemoModal
        open={demoModalOpen}
        blueprint={activeBlueprint}
        selectedNode={selectedNode}
        chaosMode={chaosMode}
        onClose={() => setDemoModalOpen(false)}
      />

      {/* Deep-Link Clipboard Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded border border-[#10B981]/50 bg-[#0B1120] px-4 py-2.5 text-xs font-medium text-[#F8FAFC]"
        >
          <CheckCircle2 className="h-4 w-4 text-[#10B981] shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
