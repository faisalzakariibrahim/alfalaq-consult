import 'server-only'

// Characters that are invisible or reorder text, so they can spoof how a message reads:
// bidi embeddings/overrides/isolates and marks, zero-width characters, word joiner, BOM,
// and soft hyphen.
const INVISIBLE = /[\u00AD\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u206F\uFEFF]/g
// C0 controls, DEL and C1 controls.
const CONTROLS = /[\u0000-\u001F\u007F-\u009F]/g
const CONTROLS_EXCEPT_NEWLINE = /[\u0000-\u0009\u000B-\u001F\u007F-\u009F]/g

/** True if the string has no lone UTF-16 surrogates (it can be encoded as UTF-8). */
export function isWellFormed(value: string): boolean {
  return !/\p{Cs}/u.test(value)
}

/** For one-line fields: line breaks and tabs become spaces, then invisible and control characters are removed. */
export function cleanLine(value: string): string {
  return value
    .replace(/[\t\n\r\u2028\u2029]+/g, ' ')
    .replace(INVISIBLE, '')
    .replace(CONTROLS, '')
    .replace(/ {2,}/g, ' ')
    .trim()
}

/** For the multi-line details field: keeps \n, normalises other line breaks, removes the rest. */
export function cleanMultiline(value: string): string {
  return value
    .replace(/\r\n?|[\u2028\u2029\u0085]/g, '\n')
    .replace(/\t/g, ' ')
    .replace(INVISIBLE, '')
    .replace(CONTROLS_EXCEPT_NEWLINE, '')
    .trim()
}
