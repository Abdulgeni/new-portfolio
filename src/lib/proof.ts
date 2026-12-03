import type { SiteData } from './sanitize';

export interface ProofPick {
  projectId: string;
  label: string;
}

/** Which verified metrics appear on the home page. Each pair must exist in me.json. */
export const PROOF_PICKS: readonly ProofPick[] = [
  { projectId: 'lumen', label: 'Quota concurrency test' },
  { projectId: 'bastion', label: 'Tests' },
  { projectId: 'kubeguard', label: 'Coverage' },
  { projectId: 'aegis', label: 'Tests' },
  { projectId: 'field-app', label: 'Tests passing' },
  { projectId: 'invoice-scanner', label: 'Tests' },
];

export interface ProofTile {
  projectId: string;
  project: string;
  label: string;
  value: string;
}

export function resolveProof(site: SiteData, picks: readonly ProofPick[] = PROOF_PICKS): ProofTile[] {
  const tiles: ProofTile[] = [];
  for (const pick of picks) {
    const project = site.projects.find((p) => p.id === pick.projectId);
    const metric = project?.verifiedMetrics.find((m) => m.label === pick.label);
    if (project && metric) {
      tiles.push({
        projectId: project.id,
        project: project.name,
        label: metric.label,
        value: metric.value,
      });
    }
  }
  return tiles;
}
