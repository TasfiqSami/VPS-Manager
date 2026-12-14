/**
 * Only same-site, absolute-path redirects are allowed after sign-in. Protocol-relative
 * (`//host`) and backslash tricks (`/\host`) would otherwise leave the site.
 */
export function safeNextPath(next: string | null | undefined, fallback = "/"): string {
  if (!next || !next.startsWith("/")) return fallback;
  if (next.startsWith("//") || next.startsWith("/\\")) return fallback;
  if (/[\u0000-\u001f]/.test(next)) return fallback;
  return next;
}
