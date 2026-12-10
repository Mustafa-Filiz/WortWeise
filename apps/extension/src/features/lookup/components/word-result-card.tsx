import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@wortweise/ui/components/card";
import type { WordSearchResult } from "../types";

export function WordResultCard({ word }: { word: WordSearchResult }) {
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
      </CardContent>
    </Card>
  );
}
