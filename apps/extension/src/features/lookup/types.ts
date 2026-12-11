export type WordSearchResult = {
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

export type LookupRequest = {
  type: "LOOKUP_WORDS";
  query: string;
};

export type LookupResponse =
  | { ok: true; words: WordSearchResult[] }
  | { ok: false; message: string };

export type AddUserWordRequest = {
  type: "ADD_USER_WORD";
  wordId: string;
};

export type AddUserWordResponse = { ok: true } | { ok: false; message: string };
