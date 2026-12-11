import { browser } from "wxt/browser";
import type { LookupRequest, LookupResponse } from "../types";

export async function lookupWords(query: string) {
  const request: LookupRequest = {
    type: "LOOKUP_WORDS",
    query,
  };

  const response = (await browser.runtime.sendMessage(
    request,
  )) as LookupResponse;

  if (!response.ok) {
    throw new Error(response.message);
  }

  return response.words;
}
