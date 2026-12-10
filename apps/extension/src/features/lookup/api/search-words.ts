import type { WordSearchResult } from "../types";

const API_BASE_URL =
  import.meta.env.VITE_API_URL ?? "http://localhost:3001/api";

type ApiErrorResponse = {
  error?: {
    message?: string;
  };
};

export async function searchWords(query: string): Promise<WordSearchResult[]> {
  const params = new URLSearchParams({
    q: query,
    language: "de",
    translationLanguage: "tr",
  });

  const response = await fetch(
    `${API_BASE_URL}/words/search?${params.toString()}`,
  );

  const body = (await response.json().catch(() => null)) as
    | WordSearchResult[]
    | ApiErrorResponse
    | null;

  if (!response.ok) {
    const errorBody = body as ApiErrorResponse | null;
    throw new Error(errorBody?.error?.message ?? "The lookup request failed.");
  }

  if (!Array.isArray(body)) {
    throw new Error("The server returned an invalid response.");
  }

  return body;
}
