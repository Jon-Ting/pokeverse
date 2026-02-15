export type InspirationPokemon = {
  name: string;
  types: string[];
  description: string;
  abilities: string[];
};

export type InspirationResult = {
  traits: string;
  verse: string;
};

export type ProviderId =
  | "groq"
  | "fireworks"
  | "cohere"
  | "mistral"
  | "openai"
  | "anthropic"
  | "gemini"
  | "xai"
  | "deepseek";

export type ProviderOptions = {
  provider: ProviderId;
  model: string;
};
