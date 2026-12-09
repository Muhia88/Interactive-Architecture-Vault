'use client';

import React, { useMemo, useState } from 'react';
import { Check, CheckCircle2, Copy, Loader2, Mail, X } from 'lucide-react';
import type { ArchitectureNode, BlueprintDefinition } from '@/data/blueprints';

interface BookDemoModalProps {
  open: boolean;
  blueprint: BlueprintDefinition;
  selectedNode: ArchitectureNode;
  chaosMode: boolean;
  onClose: () => void;
}

interface IntakeResponse {
  ok: boolean;
  referenceId: string;
  receivedAt: string;
  deliveredChannels: string[];
  destinationEmail: string;
  error?: string;
}

const SCALE_OPTIONS = [
  '< 500 TPS / Multi-Branch Sync',
  '500 – 5,000 TPS / High-Volume CDC',
  '5,000 – 25,000+ TPS / Core Ledger',
  '100,000+ Automated AI Ops / Month',
];

export function BookDemoModal({
  open,
  blueprint,
  selectedNode,
  chaosMode,
  onClose,
}: BookDemoModalProps) {
  const [workEmail, setWorkEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [currentStack, setCurrentStack] = useState('');
  const [targetScale, setTargetScale] = useState(SCALE_OPTIONS[1]);
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submission, setSubmission] = useState<IntakeResponse | null>(null);
  const [copiedBrief, setCopiedBrief] = useState(false);

  const briefSummary = useMemo(() => {
    return [
      `Infinira Architecture Review Request (${submission?.referenceId ?? 'DRAFT'})`,
      `Blueprint: ${blueprint.code} — ${blueprint.title}`,
      `Inspected Node: ${selectedNode.name} (${selectedNode.latencyTag})`,
      `Chaos Failover Tested: ${chaosMode ? 'Yes' : 'No'}`,
      `Work Email: ${workEmail}`,
      `Company: ${companyName}`,
      `Current Tech Stack: ${currentStack}`,
      `Target Scale: ${targetScale}`,
      notes.trim() ? `Notes: ${notes.trim()}` : null,
    ]
      .filter(Boolean)
      .join('\n');
  }, [
    blueprint.code,
    blueprint.title,
    chaosMode,
    companyName,
    notes,
    selectedNode.latencyTag,
    selectedNode.name,
    submission?.referenceId,
    targetScale,
    workEmail,
    currentStack,
  ]);

  if (!open) return null;

  const isFreeEmailDomain = /@(gmail|yahoo|hotmail|outlook|icloud)\.com$/i.test(
    workEmail.trim()
  );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const emailTrimmed = workEmail.trim();
    const companyTrimmed = companyName.trim();
    const stackTrimmed = currentStack.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      setErrorMsg('Please enter a valid work email address.');
      return;
    }
    if (companyTrimmed.length < 2) {
      setErrorMsg('Please enter your company name.');
      return;
    }
    if (stackTrimmed.length < 2) {
      setErrorMsg('Please describe your current tech stack (e.g. Oracle ERP, Postgres).');
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);

    try {
      const response = await fetch('/api/architecture-intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workEmail: emailTrimmed,
          companyName: companyTrimmed,
          currentStack: stackTrimmed,
          targetScale,
          notes: notes.trim(),
          blueprintId: blueprint.id,
          selectedNodeId: selectedNode.id,
          chaosTested: chaosMode,
        }),
      });

      const payload = (await response.json()) as IntakeResponse;
      if (!response.ok || !payload.ok) {
        setErrorMsg(payload.error ?? 'Unable to submit intake request.');
        return;
      }

      setSubmission(payload);
    } catch {
      setErrorMsg('Network error submitting request. Please retry or email hello@infinira.org.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(briefSummary);
      setCopiedBrief(true);
      window.setTimeout(() => setCopiedBrief(false), 1800);
    } catch {
      setCopiedBrief(false);
    }
  };

  const handleResetAndClose = () => {
    setSubmission(null);
    setErrorMsg(null);
    setSubmitting(false);
    onClose();
  };

  const mailtoHref = `mailto:${submission?.destinationEmail ?? 'hello@infinira.org'}?subject=${encodeURIComponent(
    `Architecture Review: ${blueprint.code} ${blueprint.shortTitle} (${companyName})`
  )}&body=${encodeURIComponent(briefSummary)}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-demo-title"
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#060913]/85 backdrop-blur-sm p-4"
    >
      <div className="w-full max-w-lg rounded border border-[#1E293B] bg-[#0B1120] overflow-hidden">
        {/* Modal Header */}
        <div className="border-b border-[#1E293B] bg-[#080D1A] px-5 py-4 flex items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] text-[#06B6D4] tabular-telemetry">
              ARCHITECTURE REVIEW · {blueprint.code}
            </p>
            <h2 id="book-demo-title" className="text-lg font-semibold text-[#F8FAFC]">
              Request Custom Architecture &amp; Demo
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close modal"
            className="rounded border border-[#1E293B] bg-[#060913] p-1.5 text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Context Banner */}
        <div className="border-b border-[#1E293B] bg-[#060913] px-5 py-3 text-xs">
          <div className="text-[#94A3B8]">
            Pre-filled Blueprint:{' '}
            <span className="font-semibold text-[#F8FAFC]">{blueprint.title}</span>
          </div>
          <div className="mt-0.5 font-mono text-[11px] text-[#64748B] tabular-telemetry">
            Node Context: {selectedNode.shortLabel} · Chaos Tested:{' '}
            {chaosMode ? 'Active' : 'Standby'}
          </div>
        </div>

        {submission ? (
          <div className="p-5 space-y-4">
            <div className="rounded border border-[#10B981]/40 bg-[#10B981]/10 p-4 flex items-start gap-3">
              <CheckCircle2
                className="h-5 w-5 text-[#10B981] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <h3 className="text-sm font-semibold text-[#F8FAFC]">
                  Architecture Request Verified ({submission.referenceId})
                </h3>
                <p className="mt-1 text-xs text-[#CBD5E1] leading-relaxed">
                  {submission.deliveredChannels.length > 0 ? (
                    <>
                      Dispatched via{' '}
                      <span className="font-mono text-[#6EE7B7]">
                        {submission.deliveredChannels.join(' + ')}
                      </span>{' '}
                      to Infinira Solutions Architecture (
                      <span className="font-mono text-[#67E8F9]">
                        {submission.destinationEmail}
                      </span>
                      ).
                    </>
                  ) : (
                    <>
                      Server validation passed. No outbound email/webhook secret is
                      configured in this preview environment yet, so use the direct{' '}
                      <span className="font-mono text-[#67E8F9]">
                        {submission.destinationEmail}
                      </span>{' '}
                      action or copy the brief below.
                    </>
                  )}
                </p>
              </div>
            </div>

            <pre className="rounded border border-[#1E293B] bg-[#060913] p-3 font-mono text-xs text-[#CBD5E1] overflow-x-auto whitespace-pre-wrap leading-relaxed tabular-telemetry">
              {briefSummary}
            </pre>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleCopyBrief}
                className="inline-flex items-center gap-1.5 rounded border border-[#1E293B] bg-[#060913] px-3.5 py-2 text-xs font-medium text-[#F8FAFC] hover:border-[#334155] cursor-pointer"
              >
                {copiedBrief ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                    Copied Brief
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#06B6D4]" aria-hidden="true" />
                    Copy Intake Brief
                  </>
                )}
              </button>

              <a
                href={mailtoHref}
                className="inline-flex items-center gap-1.5 rounded bg-[#06B6D4] px-4 py-2 text-xs font-semibold text-[#060913] hover:bg-[#22D3EE]"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                Send to {submission.destinationEmail}
              </a>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            {errorMsg && (
              <div
                role="alert"
                className="rounded border border-[#EF4444]/50 bg-[#EF4444]/10 px-3 py-2 text-xs text-[#FCA5A5]"
              >
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="intake-email"
                  className="block text-xs font-medium text-[#CBD5E1] mb-1"
                >
                  Work Email *
                </label>
                <input
                  id="intake-email"
                  type="email"
                  required
                  value={workEmail}
                  onChange={(e) => setWorkEmail(e.target.value)}
                  placeholder="cto@company.com"
                  className="w-full rounded border border-[#1E293B] bg-[#060913] px-3 py-2 text-sm text-[#F8FAFC] placeholder:text-[#475569] focus:border-[#06B6D4] focus:outline-none"
                />
                {isFreeEmailDomain && (
                  <p className="mt-1 text-[11px] text-[#FCD34D]">
                    Tip: Corporate email prioritizes fast-track sandbox provisioning.
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="intake-company"
                  className="block text-xs font-medium text-[#CBD5E1] mb-1"
                >
                  Company Name *
                </label>
                <input
                  id="intake-company"
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Meridian Logistics Group"
                  className="w-full rounded border border-[#1E293B] bg-[#060913] px-3 py-2 text-sm text-[#F8FAFC] placeholder:text-[#475569] focus:border-[#06B6D4] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="intake-stack"
                className="block text-xs font-medium text-[#CBD5E1] mb-1"
              >
                Current Tech Stack *
              </label>
              <input
                id="intake-stack"
                type="text"
                required
                value={currentStack}
                onChange={(e) => setCurrentStack(e.target.value)}
                placeholder="Oracle 19c ERP, Node.js monolith, AWS RDS Postgres"
                className="w-full rounded border border-[#1E293B] bg-[#060913] px-3 py-2 text-sm text-[#F8FAFC] placeholder:text-[#475569] focus:border-[#06B6D4] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="intake-scale"
                className="block text-xs font-medium text-[#CBD5E1] mb-1"
              >
                Target Throughput / Scale
              </label>
              <select
                id="intake-scale"
                value={targetScale}
                onChange={(e) => setTargetScale(e.target.value)}
                className="w-full rounded border border-[#1E293B] bg-[#060913] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#06B6D4] focus:outline-none"
              >
                {SCALE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="intake-notes"
                className="block text-xs font-medium text-[#CBD5E1] mb-1"
              >
                Bottleneck or Compliance Constraints (Optional)
              </label>
              <textarea
                id="intake-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Must maintain PCI-DSS boundary or cutover without ERP downtime."
                className="w-full rounded border border-[#1E293B] bg-[#060913] px-3 py-2 text-sm text-[#F8FAFC] placeholder:text-[#475569] focus:border-[#06B6D4] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="rounded border border-[#1E293B] px-4 py-2 text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded bg-[#06B6D4] px-4 py-2 text-xs font-semibold text-[#060913] hover:bg-[#22D3EE] disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8FAFC]"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                {submitting ? 'Submitting Brief...' : 'Submit Architecture Review Request'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
