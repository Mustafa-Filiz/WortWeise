import type { WordSearchResult } from "../types";
import { WordResultCard } from "./word-result-card";

export function LookupResults({ words }: { words: WordSearchResult[] }) {
  if (words.length === 0) return null;

  return (
    <section className="grid gap-3" aria-label="Dictionary results">
      {words.map((word) => (
        <WordResultCard key={word.id} word={word} />
      ))}
    </section>
  );
}
