import { useEffect, useState } from "react";
import { browser } from "wxt/browser";

export type SelectionState = "loading" | "selected" | "empty" | "unavailable";

export function useSelectedText() {
  const [selectedText, setSelectedText] = useState<string | null>(null);
  const [state, setState] = useState<SelectionState>("loading");

  useEffect(() => {
    let isMounted = true;

    async function readSelection() {
      try {
        const [tab] = await browser.tabs.query({
          active: true,
          currentWindow: true,
        });

        if (!tab?.id) {
          throw new Error("Could not access the current tab.");
        }

        const [result] = await browser.scripting.executeScript({
          target: { tabId: tab?.id },
          func: () => window.getSelection()?.toString().trim() ?? "",
        });

        if (!isMounted) return;

        const text = result?.result?.trim() ?? "";
        setSelectedText(text || null);
        setState(text ? "selected" : "empty");
      } catch {
        if (isMounted) {
          setState("unavailable");
        }
      }
    }

    void readSelection();

    return () => {
      isMounted = false;
    };
  }, []);

  return { selectedText, state };
}
