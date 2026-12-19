// Shared JWT secret for sessions and password-reset tokens.
// Safe to import from middleware (Edge runtime): no Node-only APIs.

const DEV_FALLBACK = 'sisnt-dev-only-secret-do-not-use-in-production';

let cached: Uint8Array | null = null;

export function getJwtSecret(): Uint8Array {
  if (cached) return cached;
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error(
        'JWT_SECRET is missing or shorter than 32 characters. Set it in your hosting environment variables.'
      );
    }
    cached = new TextEncoder().encode(secret || DEV_FALLBACK);
    return cached;
  }
  cached = new TextEncoder().encode(secret);
  return cached;
}
