/** Capitalises each word the way the 2018 song list was typed in ("sneaky snitch" -> "Sneaky Snitch"). */
export const titleCase = (s: string) => s.replace(/(^|[\s-])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toUpperCase());
