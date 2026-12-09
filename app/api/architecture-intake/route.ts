import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { BLUEPRINT_MAP } from '@/data/blueprints';

const IntakeSchema = z
  .object({
    workEmail: z.string().trim().email('Valid work email is required').max(160),
    companyName: z.string().trim().min(2, 'Company name is required').max(120),
    currentStack: z.string().trim().min(2, 'Current tech stack is required').max(300),
    targetScale: z.string().trim().min(2).max(120),
    notes: z.string().trim().max(1200).optional().default(''),
    blueprintId: z.enum([
      'erp-sync',
      'payment-ledger',
      'ai-orchestrator',
      'inventory-mesh',
    ]),
    selectedNodeId: z.string().trim().min(1).max(80),
    chaosTested: z.boolean(),
  })
  .strict();

// Sliding-window per-IP limiter to prevent outbound notification abuse
const rateLimitMap = new Map<string, number[]>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 10;

function checkRateLimit(clientKey: string): boolean {
  const now = Date.now();
  const timestamps = (rateLimitMap.get(clientKey) ?? []).filter(
    (ts) => now - ts < WINDOW_MS
  );
  if (timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    rateLimitMap.set(clientKey, timestamps);
    return false;
  }
  timestamps.push(now);
  rateLimitMap.set(clientKey, timestamps);
  return true;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export async function POST(req: NextRequest) {
  const forwardedFor = req.headers.get('x-forwarded-for');
  const clientIp = forwardedFor ? forwardedFor.split(',')[0].trim() : 'unknown';

  if (!checkRateLimit(clientIp)) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait a few minutes before retrying.' },
      { status: 429 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = IntakeSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? 'Invalid intake request parameters.',
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const blueprint = BLUEPRINT_MAP[data.blueprintId];
  const node =
    blueprint.nodes.find((n) => n.id === data.selectedNodeId) ?? blueprint.nodes[0];

  const suffix = Math.floor(1000 + Math.random() * 9000);
  const referenceId = `INF-${blueprint.code.replace('-', '')}-${suffix}`;
  const receivedAt = new Date().toISOString();

  const structuredBrief = {
    referenceId,
    receivedAt,
    blueprintCode: blueprint.code,
    blueprintTitle: blueprint.title,
    inspectedNode: `${node.name} (${node.latencyTag})`,
    chaosTested: data.chaosTested,
    workEmail: data.workEmail,
    companyName: data.companyName,
    currentStack: data.currentStack,
    targetScale: data.targetScale,
    notes: data.notes,
  };

  const deliveredChannels: string[] = [];

  // Optional Resend email dispatch when RESEND_API_KEY is configured in server secrets
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const leadsEmail = process.env.INFINIRA_LEADS_EMAIL?.trim() || 'hello@infinira.org';

  if (resendApiKey) {
    try {
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'Infinira Architecture Vault <vault@infinira.org>',
          to: [leadsEmail],
          reply_to: data.workEmail,
          subject: `[${referenceId}] Architecture Review: ${blueprint.code} (${data.companyName})`,
          html: `
            <h2>Infinira Architecture Review Request (${escapeHtml(referenceId)})</h2>
            <p><strong>Blueprint:</strong> ${escapeHtml(blueprint.code)} — ${escapeHtml(blueprint.title)}</p>
            <p><strong>Inspected Node:</strong> ${escapeHtml(node.name)} (${escapeHtml(node.latencyTag)})</p>
            <p><strong>Chaos Failover Tested:</strong> ${data.chaosTested ? 'Yes' : 'No'}</p>
            <hr />
            <p><strong>Work Email:</strong> ${escapeHtml(data.workEmail)}</p>
            <p><strong>Company:</strong> ${escapeHtml(data.companyName)}</p>
            <p><strong>Current Tech Stack:</strong> ${escapeHtml(data.currentStack)}</p>
            <p><strong>Target Scale:</strong> ${escapeHtml(data.targetScale)}</p>
            <p><strong>Notes:</strong> ${escapeHtml(data.notes || 'None provided')}</p>
          `,
        }),
        signal: AbortSignal.timeout(6000),
      });
      if (resendRes.ok) {
        deliveredChannels.push('email');
      }
    } catch {
      // Non-fatal: report honest delivery channel state below
    }
  }

  // Optional HTTPS CRM/Slack webhook dispatch when LEADS_WEBHOOK_URL is configured
  const webhookRaw = process.env.LEADS_WEBHOOK_URL?.trim();
  if (webhookRaw) {
    try {
      const webhookUrl = new URL(webhookRaw);
      if (webhookUrl.protocol === 'https:') {
        const hookRes = await fetch(webhookUrl.toString(), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(structuredBrief),
          signal: AbortSignal.timeout(6000),
        });
        if (hookRes.ok) {
          deliveredChannels.push('webhook');
        }
      }
    } catch {
      // Non-fatal: report honest delivery channel state below
    }
  }

  return NextResponse.json({
    ok: true,
    referenceId,
    receivedAt,
    deliveredChannels,
    destinationEmail: leadsEmail,
    brief: structuredBrief,
  });
}
