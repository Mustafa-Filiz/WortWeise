// packages/utils/src/words/normalize-word.js
export function normalizeWord(value) {
  return value.trim().normalize("NFC").toLocaleLowerCase("de-DE");
}
