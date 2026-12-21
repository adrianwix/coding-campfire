import { describe, expect, it } from 'vitest';
import { hashPassword, isHashed, verifyPassword } from './password';

describe('delete passwords', () => {
  it('are stored salted and hashed, never as typed', async () => {
    const a = await hashPassword('secret');
    const b = await hashPassword('secret');
    expect(isHashed(a)).toBe(true);
    expect(a).not.toContain('secret');
    expect(a).not.toBe(b);
  });

  it('verify only the right password', async () => {
    const stored = await hashPassword('secret');
    expect(await verifyPassword('secret', stored)).toBe(true);
    expect(await verifyPassword('Secret', stored)).toBe(false);
    expect(await verifyPassword('', stored)).toBe(false);
    expect(await verifyPassword(undefined, stored)).toBe(false);
  });

  it('never match a value stored in another format', async () => {
    expect(await verifyPassword('secret', 'secret')).toBe(false);
  });
});
