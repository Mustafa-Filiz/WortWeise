import { useEffect, useState } from "react";
import { browser } from "wxt/browser";
import "./App.css";

type Word = {
  id: string;
  lemma: string;
  language: string;
  partOfSpeech: string | null;
  article: string | null;
  pluralForm: string | null;
  translations: Array<{
    language: string;
    translation: string;
  }>;
  definitions: Array<{
    language: string;
    definition: string;
    sourceType: string;
  }>;
};

const API_BASE_URL =
  import.meta.env.VITE_API_URL ?? "http://localhost:3001/api";

function App() {
  const [query, setQuery] = useState("");
  const [words, setWords] = useState<Word[]>([]);
  const [message, setMessage] = useState(
    "Select a word on a page to get started.",
  );
  const [isLoading, setIsLoading] = useState(false);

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

        const selectedText = result?.result?.trim() ?? "";

        if (selectedText) {
          setQuery(selectedText);
          setMessage("Selected text is ready. Start the lookup.");
        } else {
          setMessage("Select a German word on the page, then open WortWeise.");
        }
      } catch {
        if (isMounted) {
          setMessage("This page does not allow text selection access.");
        }
      }
    }

    void readSelection();

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const searchTerm = query.trim();

    if (!searchTerm) {
      setMessage("Enter a word or select one on the page.");
      return;
    }

    setIsLoading(true);
    setWords([]);
    setMessage("Looking up the word...");

    try {
      const params = new URLSearchParams({
        q: searchTerm,
        language: "de",
        translationLanguage: "tr",
      });

      const response = await fetch(
        `${API_BASE_URL}/words/search?${params.toString()}`,
      );

      const body = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(body?.error?.message ?? "The lookup failed.");
      }

      const results = body as Word[];
      setWords(results);
      setMessage(
        results.length > 0
          ? `${results.length} matching result${results.length === 1 ? "" : "s"}`
          : "No matching words found.",
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The lookup failed.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="popup">
      <header className="popup__header">
        <h1>WortWeise</h1>
        <p>Look up German words while you read.</p>
      </header>

      <form className="lookup-form" onSubmit={handleSubmit}>
        <label htmlFor="word-query">German word</label>
        <div className="lookup-form__row">
          <input
            id="word-query"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Type or select a word"
            maxLength={100}
          />
          <button type="submit" disabled={isLoading}>
            {isLoading ? "Searching..." : "Look up"}
          </button>
        </div>
      </form>

      <p className="status" role="status">
        {message}
      </p>

      <section className="results" aria-label="Dictionary results">
        {words.map((word) => (
          <article className="word-card" key={word.id}>
            <h2>{[word.article, word.lemma].filter(Boolean).join(" ")}</h2>

            {word.partOfSpeech && (
              <p className="word-card__part-of-speech">{word.partOfSpeech}</p>
            )}

            {word.translations.map((item) => (
              <p className="word-card__translation" key={item.language}>
                {item.translation}
              </p>
            ))}

            {word.definitions.map((item, index) => (
              <p
                className="word-card__definition"
                key={`${item.language}-${index}`}
              >
                {item.definition}
              </p>
            ))}

            {word.pluralForm && (
              <p className="word-card__details">Plural: {word.pluralForm}</p>
            )}
          </article>
        ))}
      </section>
    </main>
  );
}

export default App;
