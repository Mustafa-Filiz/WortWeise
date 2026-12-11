import { useEffect, useState } from "react";
import { browser } from "wxt/browser";
import { Button } from "@wortweise/ui/components/button";
import { lookupWords } from "../api/lookup-words";
import type { AddUserWordResponse, WordSearchResult } from "../types";
import { WordResultCard } from "./word-result-card";

type SelectionPopupProps = {
  selectedText: string;
  onClose: () => void;
};

export function SelectionPopup({ selectedText, onClose }: SelectionPopupProps) {
  const [words, setWords] = useState<WordSearchResult[]>([]);
  const [message, setMessage] = useState("Looking up the selected text...");
  const [savingWordId, setSavingWordId] = useState<string | null>(null);
  const [savedWordIds, setSavedWordIds] = useState<string[]>([]);
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    void lookupWords(selectedText)
      .then((results) => {
        if (!isMounted) return;

        setWords(results);
        setMessage(results.length ? "" : "No matching words found.");
      })
      .catch((error: unknown) => {
        if (!isMounted) return;

        setMessage(
          error instanceof Error ? error.message : "The lookup failed.",
        );
      });

    return () => {
      isMounted = false;
    };
  }, [selectedText]);

  async function handleSave(word: WordSearchResult) {
    setSavingWordId(word.id);
    setSaveMessage("");

    try {
      const response = (await browser.runtime.sendMessage({
        type: "ADD_USER_WORD",
        wordId: word.id,
      })) as AddUserWordResponse;

      if (!response.ok) {
        setSaveMessage(response.message);
        return;
      }

      setSavedWordIds((current) => [...current, word.id]);
    } catch {
      setSaveMessage("The word could not be saved.");
    } finally {
      setSavingWordId(null);
    }
  }

  return (
    <section className="pointer-events-auto w-[360px] max-w-[calc(100vw-16px)] rounded-xl border bg-popover p-3 text-popover-foreground shadow-xl">
      <header className="mb-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate font-semibold">{selectedText}</h2>
          <p className="text-xs text-muted-foreground">WortWeise</p>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Close lookup"
          onClick={onClose}
        >
          ×
        </Button>
      </header>

      {message && (
        <p className="text-muted-foreground" role="status">
          {message}
        </p>
      )}

      <div className="grid max-h-[min(420px,65vh)] gap-2 overflow-y-auto">
        {saveMessage && (
          <p className="text-sm text-muted-foreground" role="status">
            {saveMessage}
          </p>
        )}

        <div className="grid max-h-[min(420px,65vh)] gap-2 overflow-y-auto">
          {words.map((word) => (
            <WordResultCard
              key={word.id}
              word={word}
              onSave={() => void handleSave(word)}
              isSaving={savingWordId === word.id}
              isSaved={savedWordIds.includes(word.id)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
