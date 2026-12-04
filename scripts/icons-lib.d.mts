// Types for `@gracesoft-dev/facade/icons` (Node: SSR, build scripts, CLIs).

export type IconSet =
  'lucide' | 'ph' | 'ph-thin' | 'ph-light' | 'ph-bold' | 'ph-fill' | 'ph-duotone';

export interface IconSetInfo {
  label: string;
  dir: string;
  suffix: string;
  licence: string;
}

export interface IconOptions {
  /** Accessible name. Without it the icon is decorative (aria-hidden). */
  label?: string;
  /** Extra classes, e.g. "gs-icon--lg". */
  class?: string;
}

export const PHOSPHOR_WEIGHTS: readonly string[];

/** Inline SVG markup, e.g. icon('lucide:house') or icon('ph-bold:gear', { label: 'Settings' }). */
export function icon(name: string, options?: IconOptions): string;
export function iconSets(): Record<IconSet, IconSetInfo>;
export function listIcons(set: IconSet | string): string[];
export function parseIconName(name: string): { set: string; icon: string };
export function readIcon(name: string): {
  set: string;
  icon: string;
  viewBox: string;
  attrs: Record<string, string>;
  body: string;
};
export function buildSprite(set: IconSet | string, only?: string[]): string;
/** Every icon reference: `set:icon` strings and 2.x `data-icon` hosts (resolved to `set:icon`). */
export function scanIconNames(text: string): string[];
/** 2.x `data-icon` hosts: `data-icon="mail"` → lucide:mail; `ph:x` + `data-icon-weight="bold"` → ph-bold:x. */
export function scanIconHosts(text: string): { spec: string; name: string; index: number }[];
export function pkgDir(name: string): string;
