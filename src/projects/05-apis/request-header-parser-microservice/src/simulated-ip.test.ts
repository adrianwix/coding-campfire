import { describe, expect, it } from 'vitest';
import { COUNTRIES, LANGUAGE_COUNTRIES, TIME_ZONES, guessCountry, simulateIp } from './simulated-ip';

describe('guessCountry', () => {
  it('uses the region subtag first', () => {
    expect(guessCountry(['es-VE'], 'America/Caracas')).toMatchObject({ code: 'VE', country: 'Venezuela', basis: 'region' });
    expect(guessCountry(['pt-BR'])).toMatchObject({ country: 'Brazil', basis: 'region' });
    expect(guessCountry(['es-VE'], 'Europe/Madrid').country).toBe('Venezuela');
  });
  it('falls back to the time zone when the locale has no region', () => {
    expect(guessCountry(['en-US'], 'America/New_York').country).toBe('United States');
    expect(guessCountry(['en'], 'Europe/London')).toMatchObject({ country: 'United Kingdom', basis: 'timezone' });
    expect(guessCountry(['de'], 'Europe/Berlin')).toMatchObject({ country: 'Germany', basis: 'timezone' });
  });
  it('falls back to the language alone', () => {
    expect(guessCountry(['de'], 'UTC')).toMatchObject({ country: 'Germany', basis: 'language' });
  });
  it('is unknown for an unknown locale with a UTC time zone', () => {
    expect(guessCountry(['xx'], 'UTC')).toEqual({ country: 'unknown', basis: 'unknown' });
    expect(guessCountry([], undefined).country).toBe('unknown');
  });
  it('has table entries that all point at known countries', () => {
    for (const c of [...Object.values(TIME_ZONES), ...Object.values(LANGUAGE_COUNTRIES)]) expect(COUNTRIES[c]).toBeDefined();
  });
});

const reserved = ([a, b]: number[]) =>
  a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) ||
  (a === 172 && b >= 16 && b <= 31) || a === 192 || (a === 198 && (b === 18 || b === 19 || b === 51)) || a === 203 && b === 0;

describe('simulateIp', () => {
  it('is stable for the same locale and time zone', () => {
    const s = { languages: ['es-VE', 'es'], timeZone: 'America/Caracas' };
    expect(simulateIp(s)).toBe(simulateIp({ ...s }));
  });
  it('differs between browsers', () => {
    expect(simulateIp({ languages: ['es-VE'], timeZone: 'America/Caracas' })).not.toBe(
      simulateIp({ languages: ['en-GB'], timeZone: 'Europe/London' }),
    );
  });
  it('never lands in a private, loopback, link-local, multicast or reserved range', () => {
    for (let i = 0; i < 20000; i++) {
      const ip = simulateIp({ languages: [`x${i}`, 'en'], timeZone: `Zone/${i * 7}` });
      const o = ip.split('.').map(Number);
      expect(o).toHaveLength(4);
      expect(o.every(n => Number.isInteger(n) && n >= 0 && n <= 255)).toBe(true);
      expect(reserved(o), ip).toBe(false);
    }
  });
});
