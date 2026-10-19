// Shared between the browser bundle and the Node helpers (server.ts).
export const STAGES = ['alpha', 'beta', 'early-access', 'preview', 'stable'] as const;
export type Stage = (typeof STAGES)[number];

export const STAGE_LABELS: Record<Stage, string> = {
  alpha: 'Alpha',
  beta: 'Beta',
  'early-access': 'Early access',
  preview: 'Preview',
  stable: '',
};

export const STAGE_MESSAGES: Record<Stage, string> = {
  alpha: 'This product is in alpha. Expect rough edges and breaking changes.',
  beta: 'This product is in beta. Some things may change before launch.',
  'early-access': 'You have early access. Thanks for helping shape this product.',
  preview: 'This is a preview. Features may change before general availability.',
  stable: '',
};

/** Normalise any input (env var, attribute) to a valid stage. Unknown or empty → stable. */
export function normaliseStage(value: unknown): Stage {
  const v = String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-');
  return (STAGES as readonly string[]).includes(v) ? (v as Stage) : 'stable';
}

/** Only http(s) and relative URLs are accepted for the feedback link. */
export function safeFeedbackUrl(value: unknown): string | null {
  const v = String(value ?? '').trim();
  if (!v) return null;
  if (/^(https?:\/\/|\/(?!\/)|mailto:)/i.test(v)) return v;
  return null;
}
