import { searchWords } from "../src/features/lookup/api/search-words";
import type {
  LookupRequest,
  LookupResponse,
} from "../src/features/lookup/types";

export default defineBackground(() => {
  browser.runtime.onMessage.addListener(
    (message: LookupRequest, _sender, sendResponse) => {
      if (message.type !== "LOOKUP_WORDS") return;

      void searchWords(message.query)
        .then((words): LookupResponse => ({ ok: true, words }))
        .catch(
          (error): LookupResponse => ({
            ok: false,
            message:
              error instanceof Error ? error.message : "The lookup failed.",
          }),
        )
        .then(sendResponse);

      return true;
    },
  );
});
