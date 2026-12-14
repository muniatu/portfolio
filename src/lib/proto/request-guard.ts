/**
 * True when a browser on another site sent this request. Browsers always
 * attach `Origin` to a cross-origin POST, so a mismatch (or the opaque
 * "null" origin) means the page posting is not ours. Requests without an
 * Origin header (non-browser clients) are let through as before.
 *
 * No imports on purpose, so the Node test runner can load it directly.
 */
export function isCrossSite(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (origin === null) return false;
  try {
    return new URL(origin).host !== new URL(req.url).host;
  } catch {
    return true;
  }
}
