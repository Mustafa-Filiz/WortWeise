import type { FormEvent } from "react";
import { Button } from "@wortweise/ui/components/button";
import { Input } from "@wortweise/ui/components/input";
import { Label } from "@wortweise/ui/components/label";

type LookupFormProps = {
  query: string;
  isLoading: boolean;
  onQueryChange: (value: string) => void;
  onSearch: (query: string) => void;
};

export function LookupForm({
  query,
  isLoading,
  onQueryChange,
  onSearch,
}: LookupFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch(query);
  }

  return (
    <form className="space-y-2" onSubmit={handleSubmit}>
      <Label htmlFor="word-query">German word</Label>

      <div className="flex gap-2">
        <Input
          id="word-query"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Type or select a word"
          maxLength={100}
        />

        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Searching..." : "Look up"}
        </Button>
      </div>
    </form>
  );
}
