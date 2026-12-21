/**
 * Simulated visitor address for the in-browser backend.
 *
 * A browser cannot see its own public IP, so the browser host makes one up. Nothing is looked up or sent anywhere,
 * and the Geolocation API is never used. The country is only a guess from the browser's locale and time zone,
 * shown beside the address; the address does not belong to that country.
 *
 * Precedence for the country guess:
 *  1. the region subtag of the first language that has a known one (`es-VE` -> Venezuela),
 *  2. the time zone (`America/Caracas` -> Venezuela),
 *  3. the language alone, for languages tied to one country (`de` -> Germany),
 *  4. otherwise unknown.
 */

export const COUNTRIES: Record<string, string> = {
  AR: 'Argentina', AT: 'Austria', AU: 'Australia', BE: 'Belgium', BR: 'Brazil', CA: 'Canada', CH: 'Switzerland',
  CL: 'Chile', CN: 'China', CO: 'Colombia', CZ: 'Czechia', DE: 'Germany', DK: 'Denmark', EC: 'Ecuador', EG: 'Egypt',
  ES: 'Spain', FI: 'Finland', FR: 'France', GB: 'United Kingdom', GR: 'Greece', HU: 'Hungary', ID: 'Indonesia',
  IE: 'Ireland', IL: 'Israel', IN: 'India', IT: 'Italy', JP: 'Japan', KE: 'Kenya', KR: 'South Korea', MX: 'Mexico',
  NG: 'Nigeria', NL: 'Netherlands', NO: 'Norway', NZ: 'New Zealand', PE: 'Peru', PH: 'Philippines', PK: 'Pakistan',
  PL: 'Poland', PT: 'Portugal', RO: 'Romania', RU: 'Russia', SA: 'Saudi Arabia', SE: 'Sweden', SG: 'Singapore',
  TH: 'Thailand', TR: 'Turkey', UA: 'Ukraine', US: 'United States', UY: 'Uruguay', VE: 'Venezuela', VN: 'Vietnam',
  ZA: 'South Africa',
};

export const TIME_ZONES: Record<string, string> = {
  'America/New_York': 'US', 'America/Chicago': 'US', 'America/Denver': 'US', 'America/Los_Angeles': 'US',
  'America/Phoenix': 'US', 'America/Anchorage': 'US', 'Pacific/Honolulu': 'US', 'America/Toronto': 'CA',
  'America/Vancouver': 'CA', 'America/Edmonton': 'CA', 'America/Halifax': 'CA', 'America/Mexico_City': 'MX',
  'America/Caracas': 'VE', 'America/Bogota': 'CO', 'America/Lima': 'PE', 'America/Santiago': 'CL',
  'America/Argentina/Buenos_Aires': 'AR', 'America/Buenos_Aires': 'AR', 'America/Montevideo': 'UY',
  'America/Guayaquil': 'EC', 'America/Sao_Paulo': 'BR', 'America/Bahia': 'BR', 'America/Manaus': 'BR',
  'Europe/London': 'GB', 'Europe/Dublin': 'IE', 'Europe/Paris': 'FR', 'Europe/Berlin': 'DE', 'Europe/Madrid': 'ES',
  'Europe/Lisbon': 'PT', 'Europe/Rome': 'IT', 'Europe/Amsterdam': 'NL', 'Europe/Brussels': 'BE',
  'Europe/Zurich': 'CH', 'Europe/Vienna': 'AT', 'Europe/Stockholm': 'SE', 'Europe/Oslo': 'NO',
  'Europe/Copenhagen': 'DK', 'Europe/Helsinki': 'FI', 'Europe/Warsaw': 'PL', 'Europe/Prague': 'CZ',
  'Europe/Budapest': 'HU', 'Europe/Bucharest': 'RO', 'Europe/Athens': 'GR', 'Europe/Istanbul': 'TR',
  'Europe/Kiev': 'UA', 'Europe/Kyiv': 'UA', 'Europe/Moscow': 'RU', 'Asia/Jerusalem': 'IL', 'Africa/Cairo': 'EG',
  'Africa/Lagos': 'NG', 'Africa/Nairobi': 'KE', 'Africa/Johannesburg': 'ZA', 'Asia/Riyadh': 'SA',
  'Asia/Karachi': 'PK', 'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN', 'Asia/Bangkok': 'TH',
  'Asia/Ho_Chi_Minh': 'VN', 'Asia/Jakarta': 'ID', 'Asia/Manila': 'PH', 'Asia/Singapore': 'SG',
  'Asia/Shanghai': 'CN', 'Asia/Seoul': 'KR', 'Asia/Tokyo': 'JP', 'Australia/Sydney': 'AU',
  'Australia/Melbourne': 'AU', 'Australia/Perth': 'AU', 'Pacific/Auckland': 'NZ',
};

/** Languages tied closely enough to one country to be a (weak) guess when nothing else is known. */
export const LANGUAGE_COUNTRIES: Record<string, string> = {
  de: 'DE', fr: 'FR', it: 'IT', nl: 'NL', pt: 'BR', pl: 'PL', cs: 'CZ', sv: 'SE', da: 'DK', nb: 'NO', no: 'NO',
  fi: 'FI', el: 'GR', hu: 'HU', ro: 'RO', ru: 'RU', uk: 'UA', tr: 'TR', ja: 'JP', ko: 'KR', zh: 'CN', th: 'TH',
  vi: 'VN', id: 'ID', he: 'IL',
};

export interface CountryGuess {
  /** ISO 3166 region code, or undefined when unknown. */
  code?: string;
  /** Country name, or 'unknown'. */
  country: string;
  /** Which signal decided it. */
  basis: 'region' | 'timezone' | 'language' | 'unknown';
}

const known = (code: string | undefined): code is string => !!code && code in COUNTRIES;

export function guessCountry(languages: readonly string[], timeZone?: string): CountryGuess {
  for (const tag of languages) {
    const region = tag.split(/[-_]/).slice(1).find(p => /^[A-Za-z]{2}$/.test(p))?.toUpperCase();
    if (known(region)) return { code: region, country: COUNTRIES[region], basis: 'region' };
  }
  const tz = timeZone ? TIME_ZONES[timeZone] : undefined;
  if (known(tz)) return { code: tz, country: COUNTRIES[tz], basis: 'timezone' };
  for (const tag of languages) {
    const lang = LANGUAGE_COUNTRIES[tag.split(/[-_]/)[0].toLowerCase()];
    if (known(lang)) return { code: lang, country: COUNTRIES[lang], basis: 'language' };
  }
  return { country: 'unknown', basis: 'unknown' };
}

/** Where the simulated address comes from: the same values the guess uses. */
export interface BrowserSignals {
  languages: string[];
  timeZone?: string;
}

export function readSignals(): BrowserSignals {
  const nav: Partial<Navigator> = typeof navigator === 'undefined' ? {} : navigator;
  const languages = nav.languages?.length ? [...nav.languages] : nav.language ? [nav.language] : [];
  let timeZone: string | undefined;
  try {
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    /* no Intl time zone: the guess falls back to the language */
  }
  return { languages, timeZone };
}

/**
 * A made-up IPv4 address, stable for the same locale and time zone. The first octet is 23-99 and the others 1-254, which
 * avoids every private, loopback, link-local, carrier-grade NAT, multicast and reserved range. It is not drawn from any
 * country's real allocation and says nothing about where the visitor is.
 */
export function simulateIp({ languages, timeZone }: BrowserSignals): string {
  let h = 0x811c9dc5; // FNV-1a
  for (const ch of `${languages.join(',')}|${timeZone ?? ''}`) {
    h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193) >>> 0;
  }
  const next = () => {
    h ^= h << 13; h >>>= 0;
    h ^= h >>> 17;
    h ^= h << 5; h >>>= 0;
    return h;
  };
  next();
  return [23 + (next() % 77), 1 + (next() % 254), 1 + (next() % 254), 1 + (next() % 254)].join('.');
}

export const simulatedIpFromBrowser = () => simulateIp(readSignals());
export const guessFromBrowser = () => {
  const { languages, timeZone } = readSignals();
  return guessCountry(languages, timeZone);
};
