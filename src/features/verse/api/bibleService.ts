export const BIBLE_APIS = {
  BIBLE_API: {
    url: "https://bible-api.com/",
    random: "data/web/random",
  },
  OUR_MANNA: {
    url: "https://beta.ourmanna.com/api/v1/get",
    verseOfTheDay: "?format=json&order=daily",
  },
  MATCHED: {
    // Uses `/api/inspiration` to pick a reference, then `fetchVerseByReference` for the text.
    url: "",
  },
};

export type VerseSource = keyof typeof BIBLE_APIS;

export const VERSE_SOURCE_OPTIONS: Array<{
  value: VerseSource;
  label: string;
}> = [
  { value: "BIBLE_API", label: "Random Verse" },
  { value: "OUR_MANNA", label: "Verse of the Day" },
  { value: "MATCHED", label: "Matched Verse" },
];

export type BibleVerse = {
  text: string;
  reference: string;
};

export const fetchVerseByReference = async (
  referenceRaw: string
): Promise<BibleVerse | null> => {
  try {
    const reference =
      typeof referenceRaw === "string" ? referenceRaw.trim() : "";
    if (!reference) {
      return null;
    }

    // bible-api.com supports lookups by reference (e.g. "John 3:16")
    const url = `${BIBLE_APIS.BIBLE_API.url}${encodeURIComponent(reference)}?translation=kjv`;

    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    const textRaw = typeof data?.text === "string" ? data.text : "";
    const refRaw =
      typeof data?.reference === "string" ? data.reference : reference;

    const text = textRaw.replace(/\s+/g, " ").trim();
    const referenceOut = refRaw.replace(/\s+/g, " ").trim();

    if (!text || !referenceOut) {
      return null;
    }

    return {
      text,
      reference: referenceOut,
    };
  } catch {
    return null;
  }
};

export const fetchVerse = async (
  api: VerseSource
): Promise<BibleVerse | null> => {
  try {
    if (api === "MATCHED") {
      return null;
    }
    let url: string;
    if (api === "BIBLE_API") {
      url = `${BIBLE_APIS.BIBLE_API.url}${BIBLE_APIS.BIBLE_API.random}`;
    } else if (api === "OUR_MANNA") {
      url = `${BIBLE_APIS.OUR_MANNA.url}${BIBLE_APIS.OUR_MANNA.verseOfTheDay}`;
    } else {
      return null;
    }

    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();

    if (api === "BIBLE_API") {
      // Shape: { random_verse: { book, chapter, verse, text }, translation: { ... } }
      const textRaw =
        typeof data?.random_verse?.text === "string"
          ? data.random_verse.text
          : "";
      const book =
        typeof data?.random_verse?.book === "string"
          ? data.random_verse.book
          : "";
      const chapter =
        typeof data?.random_verse?.chapter === "number"
          ? data.random_verse.chapter
          : null;
      const verse =
        typeof data?.random_verse?.verse === "number"
          ? data.random_verse.verse
          : null;

      const text = textRaw.replace(/\s+/g, " ").trim();
      const reference =
        book && chapter && verse ? `${book} ${chapter}:${verse}` : "";

      if (!text || !reference) {
        return null;
      }

      return { text, reference };
    }

    if (api === "OUR_MANNA") {
      const text =
        typeof data?.verse?.details?.text === "string"
          ? data.verse.details.text.trim()
          : "";
      const reference =
        typeof data?.verse?.details?.reference === "string"
          ? data.verse.details.reference.trim()
          : "";
      if (!text || !reference) {
        return null;
      }
      return { text, reference };
    }

    return null;
  } catch {
    // Most common failure here is CORS or invalid JSON from the upstream API.
    return null;
  }
};
