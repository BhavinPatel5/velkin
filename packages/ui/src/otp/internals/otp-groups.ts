/**
 * code entry reads long codes in chunks: 6 / 9 digits split 3·3(·3), 8 digits 4·4.
 * True when `index` ends a chunk (and is not the last cell).
 */
export function otpGroupEnd(length: number, index: number): boolean {
  const size = length >= 6 && length % 3 === 0 ? 3 : length === 8 ? 4 : 0;
  return size > 0 && index < length - 1 && (index + 1) % size === 0;
}
