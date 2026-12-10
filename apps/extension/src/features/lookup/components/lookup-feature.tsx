import { useWordLookup } from "../hooks/use-word-lookup";
import type { SelectionState } from "../hooks/use-selected-text";
import { LookupForm } from "./lookup-form";
import { LookupResults } from "./lookup-results";

type LookupFeatureProps = {
  initialQuery: string;
  selectionState: SelectionState;
};

export function LookupFeature({
  initialQuery,
  selectionState,
}: LookupFeatureProps) {
  const lookup = useWordLookup(initialQuery);

  const statusMessage =
    lookup.message ||
    (selectionState === "loading"
      ? "Reading selected text..."
      : selectionState === "empty"
        ? "Select a German word on the page, or type one here."
        : selectionState === "unavailable"
          ? "This page does not allow text selection access."
          : "Selected text is ready. Start the lookup.");

  return (
    <main className="grid gap-4 p-4">
      <header>
        <h1 className="text-lg font-semibold">WortWeise</h1>
        <p className="text-sm text-muted-foreground">
          Look up German words while you read.
        </p>
      </header>

      <LookupForm
        query={lookup.query}
        isLoading={lookup.status === "loading"}
        onQueryChange={lookup.setQuery}
        onSearch={(query) => void lookup.search(query)}
      />

      <p className="text-sm text-muted-foreground" role="status">
        {statusMessage}
      </p>

      <LookupResults words={lookup.results} />
    </main>
  );
}
