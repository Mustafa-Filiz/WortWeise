import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@wortweise/ui/components/card";
import { Button } from "@wortweise/ui/components/button";
import type { WordSearchResult } from "../types";

type WordResultCardProps = {
  word: WordSearchResult;
  onSave?: () => void;
  isSaving?: boolean;
  isSaved?: boolean;
};

export function WordResultCard({
  word,
  onSave,
  isSaving = false,
  isSaved = false,
}: WordResultCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {[word.article, word.lemma].filter(Boolean).join(" ")}
        </CardTitle>

        {word.partOfSpeech && (
          <CardDescription>{word.partOfSpeech}</CardDescription>
        )}
      </CardHeader>

      <CardContent className="space-y-2">
        {word.translations.map((item) => (
          <p className="font-medium" key={item.language}>
            {item.translation}
          </p>
        ))}

        {word.definitions.map((item, index) => (
          <p
            className="text-muted-foreground"
            key={`${item.language}-${index}`}
          >
            {item.definition}
          </p>
        ))}

        {word.pluralForm && (
          <p className="text-sm text-muted-foreground">
            Plural: {word.pluralForm}
          </p>
        )}

        {onSave && (
          <Button
            type="button"
            size="sm"
            disabled={isSaving || isSaved}
            onClick={onSave}
          >
            {isSaved ? "Added" : isSaving ? "Adding..." : "Add to vocabulary"}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
