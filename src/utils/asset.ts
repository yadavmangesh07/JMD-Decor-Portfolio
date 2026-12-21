/**
 * Resolves public asset paths against Vite's configured `base` (e.g. `/home/`).
 * Works cleanly in Vite dev, Vite preview, and Vercel rewrites alike.
 */
export function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = path.replace(/^\/+/, '');
  return `${cleanBase}${cleanPath}`;
}
