import type { SiteData } from '../lib/sanitize';

/** What the Services page offers. Every project id here must exist in me.json (see the tests). */
export interface ServiceDef {
  id: string;
  title: string;
  summary: string;
  /** Project ids that show this work. */
  evidence: string[];
  /** Experience id, for work that is not a project. */
  experienceId?: string;
}

export const SERVICES: readonly ServiceDef[] = [
  {
    id: 'rag-agents',
    title: 'RAG assistants and AI agents',
    summary:
      'Assistants that answer from your own documents with their sources, and agents that refine their own searches. Built with a human hand-off when confidence is low.',
    evidence: ['chat-widget', 'agentic-rag', 'support-bot', 'multidoc-rag', 'invoice-extractor-mcp'],
  },
  {
    id: 'web-saas',
    title: 'Full-stack web apps and SaaS',
    summary:
      'Next.js and TypeScript products with authentication, billing, tests and CI, from the database schema to deployment.',
    evidence: ['lumen', 'al-usra-gemstone', 'opsflow'],
  },
  {
    id: 'mobile',
    title: 'Mobile apps',
    summary:
      'Flutter and React Native apps that stay correct offline, with Arabic and right-to-left support where it is needed.',
    evidence: ['halal-market', 'field-app', 'ai-assistant', 'invoice-scanner', 'opsflow-mobile'],
  },
  {
    id: 'automation',
    title: 'Workflow automation',
    summary:
      'n8n, webhooks and GitHub Actions connected to the tools a team already uses: Slack, Gmail, Airtable and GitHub.',
    evidence: ['vulnalert', 'email-automation', 'social-automation', 'pr-review-bot'],
  },
  {
    id: 'security',
    title: 'Secure-by-default engineering',
    summary:
      'Authentication, input hardening and dependency or container scanning designed in from the first commit, with tests that prove it.',
    evidence: ['bastion', 'kubeguard', 'aegis', 'phishguard', 'argus'],
  },
  {
    id: 'evaluation',
    title: 'AI output and code evaluation',
    summary:
      'Structured review of model responses and AI-generated code for correctness and quality, from my work as an AI Trainer and Code Quality Specialist at Postwork AI.',
    evidence: [],
    experienceId: 'postwork',
  },
];

/** The steps of an engagement. Each one points at something already done and checkable. */
export interface ProcessStep {
  title: string;
  text: string;
  projectId: string;
}

export const PROCESS: readonly ProcessStep[] = [
  {
    title: 'Scope it in writing',
    text: 'Requirements first. For OpsFlow I wrote the software requirements specification before the team built a module.',
    projectId: 'opsflow',
  },
  {
    title: 'Build it with tests and CI',
    text: 'Behaviour is proven by tests that run on every push, not described in a slide.',
    projectId: 'lumen',
  },
  {
    title: 'Hand it over with the reasoning',
    text: 'Decisions are recorded as architecture decision records, so the next engineer knows why.',
    projectId: 'halal-market',
  },
];

type ProofSource = 'metric' | 'outcome' | 'problem' | 'statusNote';

export interface PrincipleDef {
  id: string;
  title: string;
  statement: string;
  projectId: string;
  proof: { source: ProofSource; metricLabel?: string };
}

/** Working principles, each backed by a line that is read live from the verified project data. */
export const PRINCIPLES: readonly PrincipleDef[] = [
  {
    id: 'testable',
    title: 'Make correctness testable',
    statement: 'A claim is only worth making if a test can fail it.',
    projectId: 'lumen',
    proof: { source: 'metric', metricLabel: 'Quota concurrency test' },
  },
  {
    id: 'security',
    title: 'Build security in, then prove it',
    statement: 'Security belongs in the first commit and in the pipeline, not in a patch at the end.',
    projectId: 'bastion',
    proof: { source: 'outcome' },
  },
  {
    id: 'verify',
    title: 'Do not trust what you cannot verify',
    statement: 'Feeds, device clocks and untrusted images are inputs to check, not facts to accept.',
    projectId: 'aegis',
    proof: { source: 'problem' },
  },
  {
    id: 'honest',
    title: 'Say what is true about status',
    statement: 'Pre-launch stays pre-launch, and a demo extractor is labelled as a demo.',
    projectId: 'invoice-scanner',
    proof: { source: 'statusNote' },
  },
];

export interface ResolvedPrinciple {
  id: string;
  title: string;
  statement: string;
  projectId: string;
  projectName: string;
  proof: string;
}

export function resolvePrinciples(
  site: SiteData,
  defs: readonly PrincipleDef[] = PRINCIPLES,
): ResolvedPrinciple[] {
  const resolved: ResolvedPrinciple[] = [];
  for (const def of defs) {
    const project = site.projects.find((p) => p.id === def.projectId);
    if (!project) continue;
    let proof: string | undefined;
    if (def.proof.source === 'metric') {
      proof = project.verifiedMetrics.find((m) => m.label === def.proof.metricLabel)?.value;
    } else if (def.proof.source === 'statusNote') {
      proof = project.statusNote;
    } else {
      proof = project[def.proof.source];
    }
    if (!proof) continue;
    resolved.push({
      id: def.id,
      title: def.title,
      statement: def.statement,
      projectId: project.id,
      projectName: project.name,
      proof,
    });
  }
  return resolved;
}
