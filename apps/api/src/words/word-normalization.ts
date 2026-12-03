export function normalizeWord(value: string): string {
  return value.trim().normalize('NFC').toLocaleLowerCase('de-DE');
}
