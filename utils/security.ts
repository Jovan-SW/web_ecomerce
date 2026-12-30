/**
 * Shared security helpers for redirects, external URLs, webhook verification, and JSON-LD.
 * Pure Web-API implementation so it can safely run in both Server and Client environments.
 */

const INTERNAL_DUMMY_ORIGIN = "https://jovique.internal";

/**
 * Sanitizes a user-supplied redirect target so it can ONLY point to a safe,
 * same-origin relative path inside this application (blocks open redirects like
 * `//evil.com`, `@evil.com`, `https://evil.com`, `/\evil.com`, `javascript:...`).
 */
export function sanitizeRedirectPath(
  rawPath: string | null | undefined,
  fallback: string = "/"
): string {
  if (!rawPath || typeof rawPath !== "string") return fallback;

  const trimmed = rawPath.trim();
  if (!trimmed) return fallback;

  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    /[\r\n\0]/.test(trimmed)
  ) {
    return fallback;
  }

  try {
    const parsed = new URL(trimmed, INTERNAL_DUMMY_ORIGIN);
    if (parsed.origin !== INTERNAL_DUMMY_ORIGIN) {
      return fallback;
    }
    if (!parsed.pathname.startsWith("/") || parsed.pathname.startsWith("//")) {
      return fallback;
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}

/**
 * Extracts and sanitizes the post-auth redirect path from URLSearchParams,
 * accepting both `?next=` and `?redirect=` query parameters.
 */
export function resolveAuthRedirect(
  searchParams: { get(name: string): string | null },
  fallback: string = "/"
): string {
  const candidate = searchParams.get("next") || searchParams.get("redirect");
  return sanitizeRedirectPath(candidate, fallback);
}

/**
 * Validates an external link (e.g. Xendit invoice URL) strictly allowing `https:` URLs.
 * Blocks `javascript:`, `data:`, `vbscript:`, or malformed URLs in `<a href>`.
 */
export function sanitizeExternalUrl(
  rawUrl: string | null | undefined
): string | null {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || /[\r\n\0]/.test(trimmed)) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Constant-time token comparison for payment gateway webhooks (e.g. Xendit x-callback-token).
 * Avoids early length-exit timing leaks and fails closed when either value is missing/empty.
 */
export function verifyWebhookToken(
  receivedToken: string | null | undefined,
  expectedToken: string | null | undefined
): boolean {
  if (!receivedToken || !expectedToken) {
    return false;
  }

  const encoder = new TextEncoder();
  const a = encoder.encode(receivedToken);
  const b = encoder.encode(expectedToken);

  const maxLen = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < maxLen; i++) {
    diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  }

  return diff === 0;
}

/**
 * Serializes JSON-LD safely for embedding in `<script type="application/ld+json">`,
 * preventing `</script>` tag breakout XSS.
 */
export function safeJsonLd(data: unknown): string {
  return (JSON.stringify(data) ?? "null").replace(/</g, "\\u003c");
}
