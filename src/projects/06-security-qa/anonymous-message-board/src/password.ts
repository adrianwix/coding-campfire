/**
 * Delete passwords are stored as salted PBKDF2-SHA-256 hashes, never as typed. Web Crypto runs the same
 * in Node (the Express server) and in the browser (the service worker), so both hosts share this code.
 *
 * Stored format: `pbkdf2-sha256$<iterations>$<salt, base64>$<hash, base64>`.
 */

const ITERATIONS = 100_000;
const PREFIX = 'pbkdf2-sha256';

const toBase64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const fromBase64 = (text: string) => Uint8Array.from(atob(text), c => c.charCodeAt(0));

async function derive(password: string, salt: Uint8Array, iterations: number): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: salt as BufferSource, iterations }, key, 256);
  return new Uint8Array(bits);
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derive(password, salt, ITERATIONS);
  return `${PREFIX}$${ITERATIONS}$${toBase64(salt)}$${toBase64(hash)}`;
}

export function isHashed(stored: unknown): boolean {
  return typeof stored === 'string' && stored.startsWith(`${PREFIX}$`);
}

/** Compares in constant time once the hash is derived. A stored value in any other format never matches. */
export async function verifyPassword(password: unknown, stored: unknown): Promise<boolean> {
  if (typeof password !== 'string' || !isHashed(stored)) return false;
  const [, iterations, salt, hash] = (stored as string).split('$');
  const expected = fromBase64(hash);
  const actual = await derive(password, fromBase64(salt), Number(iterations));
  if (actual.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < actual.length; i++) diff |= actual[i] ^ expected[i];
  return diff === 0;
}
