import { searchWords } from "../src/features/lookup/api/search-words";
import type {
  AddUserWordRequest,
  AddUserWordResponse,
  LookupRequest,
  LookupResponse,
} from "../src/features/lookup/types";

const API_BASE_URL =
  import.meta.env.VITE_API_URL ?? "http://localhost:3001/api";

export default defineBackground(() => {
  browser.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if ((message as LookupRequest).type === "LOOKUP_WORDS") {
      const request = message as LookupRequest;

      void searchWords(request.query)
        .then((words): LookupResponse => ({ ok: true, words }))
        .catch(
          (error: unknown): LookupResponse => ({
            ok: false,
            message:
              error instanceof Error ? error.message : "The lookup failed.",
          }),
        )
        .then(sendResponse);

      return true;
    }

    if ((message as AddUserWordRequest).type === "ADD_USER_WORD") {
      const request = message as AddUserWordRequest;

      void fetch(`${API_BASE_URL}/user-words`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wordId: request.wordId }),
      })
        .then(async (response): Promise<AddUserWordResponse> => {
          if (response.ok) return { ok: true };

          const body = (await response.json().catch(() => null)) as {
            error?: { message?: string };
          } | null;

          return {
            ok: false,
            message:
              body?.error?.message ??
              (response.status === 401
                ? "Sign in to save words."
                : "The word could not be saved."),
          };
        })
        .catch(
          (): AddUserWordResponse => ({
            ok: false,
            message: "Could not connect to the server.",
          }),
        )
        .then(sendResponse);

      return true;
    }
  });
});
