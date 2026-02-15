export type PokemonInspirationInput = {
  name: string;
  types: string[];
  description: string;
  abilities: string[];
};

export type PokemonInspiration = {
  traits: string;
  verse: string;
};

export type LlmProviderId =
  | "anthropic"
  | "openai"
  | "gemini"
  | "cohere"
  | "mistral"
  | "deepseek"
  | "groq"
  | "fireworks"
  | "xai";

export type LlmChoice = {
  provider?: LlmProviderId;
  model?: string;
};

export type LlmDefaults = {
  provider: LlmProviderId;
  model: string;
};

export async function fetchLlmDefaults(): Promise<LlmDefaults> {
  const response = await fetch("/api/inspiration/options", {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    const message = await response.text().catch(() => "");
    throw new Error(message || `Defaults API error: ${response.status}`);
  }

  const data = (await response.json()) as Partial<LlmDefaults>;
  const provider =
    typeof data.provider === "string" ? (data.provider.trim() as any) : "";
  const model = typeof data.model === "string" ? data.model.trim() : "";

  if (!provider || !model) {
    throw new Error("Defaults API returned an invalid payload.");
  }

  return { provider, model };
}

export async function fetchPokemonInspiration(
  pokemon: PokemonInspirationInput,
  choice?: LlmChoice
): Promise<PokemonInspiration> {
  const response = await fetch("/api/inspiration", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      pokemon,
      provider: choice?.provider,
      model: choice?.model,
    }),
  });

  if (!response.ok) {
    const message = await response.text().catch(() => "");
    throw new Error(message || `Inspiration API error: ${response.status}`);
  }

  const data = (await response.json()) as Partial<PokemonInspiration>;
  const traits = typeof data.traits === "string" ? data.traits.trim() : "";
  const verse = typeof data.verse === "string" ? data.verse.trim() : "";

  if (!traits || !verse) {
    throw new Error("Inspiration API returned an invalid payload.");
  }

  return { traits, verse };
}
