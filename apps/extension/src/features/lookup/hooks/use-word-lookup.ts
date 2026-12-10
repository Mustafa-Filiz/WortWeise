import { useState } from "react";
import type { WordSearchResult } from "../types";
import { searchWords } from "../api/search-words";

export type LookupStatus = "idle" | "loading" | "success" | "error";

export function useWordLookup(initialQuery: string) {
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<WordSearchResult[]>([]);
  const [status, setStatus] = useState<LookupStatus>("idle");
  const [message, setMessage] = useState("");

  async function search(value: string) {
    const searchTerm = value.trim();

    if (!searchTerm) {
      setStatus("error");
      setMessage("Enter a word or select one on the page.");
      setResults([]);
      return;
    }

    setQuery(searchTerm);
    setStatus("loading");
    setMessage("Looking up the word...");
    setResults([]);

    try {
      const words = await searchWords(searchTerm);
      setResults(words);
      setStatus("success");
      setMessage(
        words.length
          ? `${words.length} matching result${words.length === 1 ? "" : "s"}`
          : "No matching words found.",
      );
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "The lookup failed.");
    }
  }

  return {
    query,
    setQuery,
    results,
    status,
    message,
    search,
  };
}
