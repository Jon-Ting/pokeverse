import type { ProviderId, ProviderOptions } from "./types.js";
import { generateWithAnthropic } from "./providers/anthropic.js";
import { generateWithGemini } from "./providers/gemini.js";
import { generateWithCohere } from "./providers/cohere.js";
import { generateWithOpenAICompatible } from "./providers/openaiCompatible.js";
import type { InspirationPokemon, InspirationResult } from "./types.js";

const DEFAULT_PROVIDER: ProviderId = "fireworks";

function resolveDefaultModelForProvider(
  provider: ProviderId,
  env: NodeJS.ProcessEnv
): string {
  if (provider === "groq") {
    return env.GROQ_MODEL?.trim() || "llama-3.3-70b-versatile";
  }
  if (provider === "fireworks") {
    return env.FIREWORKS_MODEL?.trim() || "accounts/fireworks/models/qwen3-8b";
  }
  if (provider === "cohere") {
    return env.COHERE_MODEL?.trim() || "command-r-plus-08-2024";
  }
  if (provider === "mistral") {
    return env.MISTRAL_MODEL?.trim() || "mistral-small-latest";
  }
  if (provider === "anthropic") {
    return env.ANTHROPIC_MODEL?.trim() || "claude-3-haiku-20240307";
  }
  if (provider === "openai") {
    return env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
  }
  if (provider === "gemini") {
    return env.GEMINI_MODEL?.trim() || "gemini-2.0-flash";
  }
  if (provider === "xai") {
    return env.XAI_MODEL?.trim() || "grok-4-fast";
  }
  if (provider === "deepseek") {
    return env.DEEPSEEK_MODEL?.trim() || "deepseek-chat";
  }
  return "";
}

export const ALLOWED_MODELS: Record<ProviderId, string[]> = {
  groq: [
    "llama-3.1-8b-instant",
    "llama-3.3-70b-versatile",
    "openai/gpt-oss-20b",
  ],
  fireworks: [
    "accounts/fireworks/models/qwen3-8b",
    "accounts/fireworks/models/deepseek-v3p2",
    "accounts/fireworks/models/kimi-k2-instruct-0905",
  ],
  cohere: [
    "command-r-08-2024",
    "command-r-plus-08-2024",
    "command-r7b-12-2024",
  ],
  mistral: [
    "open-mistral-nemo-2407",
    "mistral-small-2503",
    "mistral-small-latest",
  ],
  openai: [
    "gpt-4o-mini",
    "gpt-4.1-mini",
    "gpt-4o",
  ],
  anthropic: [
    "claude-3-haiku-20240307",
    "claude-3-5-haiku-20241022",
    "claude-haiku-4-5-20251001",
  ],
  gemini: [
    "gemini-2.0-flash",
    "gemini-2.5-flash-lite",
  ],
  xai: [
    "grok-4-fast",
    "grok-4-fast-reasoning",
  ],
  deepseek: [
    "deepseek-chat",
    "deepseek-v3.2-exp",
    "deepseek-v2",
  ],
};

export function resolveProviderOptionsFromEnv(
  env: NodeJS.ProcessEnv
): ProviderOptions {
  const providerRaw =
    typeof env.LLM_PROVIDER === "string" ? env.LLM_PROVIDER.trim() : "";
  const provider = (providerRaw || DEFAULT_PROVIDER) as ProviderId;
  const supportedProviders: ProviderId[] = [
    "groq",
    "fireworks",
    "cohere",
    "mistral",
    "openai",
    "anthropic",
    "gemini",
    "xai",
    "deepseek",
  ];

  if (!supportedProviders.includes(provider)) {
    return {
      provider: DEFAULT_PROVIDER,
      model: resolveDefaultModelForProvider(DEFAULT_PROVIDER, env),
    };
  }

  const model =
    (typeof env.LLM_MODEL === "string" && env.LLM_MODEL.trim()) ||
    resolveDefaultModelForProvider(provider, env);
  return { provider, model: model || "" };
}

export function validateProviderModel(options: ProviderOptions): string | null {
  const allowed = ALLOWED_MODELS[options.provider] || [];
  if (!options.model || typeof options.model !== "string") {
    return "Missing model.";
  }
  if (!allowed.includes(options.model)) {
    return `Model not allowed for provider "${options.provider}". Allowed: ${allowed.join(", ")}`;
  }
  return null;
}

export async function generateInspiration(args: {
  pokemon: InspirationPokemon;
  options: ProviderOptions;
  env: NodeJS.ProcessEnv;
}): Promise<InspirationResult> {
  const error = validateProviderModel(args.options);
  if (error) {
    throw new Error(error);
  }

  if (args.options.provider === "anthropic") {
    const apiKey = args.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error("Missing ANTHROPIC_API_KEY.");
    }
    return await generateWithAnthropic({
      pokemon: args.pokemon,
      apiKey,
      model: args.options.model,
    });
  }

  if (args.options.provider === "openai") {
    const apiKey = args.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error("Missing OPENAI_API_KEY.");
    }
    return await generateWithOpenAICompatible({
      pokemon: args.pokemon,
      apiKey,
      model: args.options.model,
      baseUrl: "https://api.openai.com/v1",
      providerLabel: "openai",
    });
  }

  if (args.options.provider === "gemini") {
    const apiKey = args.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("Missing GEMINI_API_KEY.");
    }
    return await generateWithGemini({
      pokemon: args.pokemon,
      apiKey,
      model: args.options.model,
    });
  }

  if (args.options.provider === "cohere") {
    const apiKey = args.env.COHERE_API_KEY;
    if (!apiKey) {
      throw new Error("Missing COHERE_API_KEY.");
    }
    return await generateWithCohere({
      pokemon: args.pokemon,
      apiKey,
      model: args.options.model,
    });
  }

  if (args.options.provider === "mistral") {
    const apiKey = args.env.MISTRAL_API_KEY;
    if (!apiKey) {
      throw new Error("Missing MISTRAL_API_KEY.");
    }
    return await generateWithOpenAICompatible({
      pokemon: args.pokemon,
      apiKey,
      model: args.options.model,
      baseUrl: "https://api.mistral.ai/v1",
      providerLabel: "mistral",
    });
  }

  if (args.options.provider === "deepseek") {
    const apiKey = args.env.DEEPSEEK_API_KEY;
    if (!apiKey) {
      throw new Error("Missing DEEPSEEK_API_KEY.");
    }
    return await generateWithOpenAICompatible({
      pokemon: args.pokemon,
      apiKey,
      model: args.options.model,
      baseUrl: "https://api.deepseek.com/v1",
      providerLabel: "deepseek",
    });
  }

  if (args.options.provider === "groq") {
    const apiKey = args.env.GROQ_API_KEY;
    if (!apiKey) {
      throw new Error("Missing GROQ_API_KEY.");
    }
    return await generateWithOpenAICompatible({
      pokemon: args.pokemon,
      apiKey,
      model: args.options.model,
      baseUrl: "https://api.groq.com/openai/v1",
      providerLabel: "groq",
    });
  }

  if (args.options.provider === "fireworks") {
    const apiKey = args.env.FIREWORKS_API_KEY;
    if (!apiKey) {
      throw new Error("Missing FIREWORKS_API_KEY.");
    }
    return await generateWithOpenAICompatible({
      pokemon: args.pokemon,
      apiKey,
      model: args.options.model,
      baseUrl: "https://api.fireworks.ai/inference/v1",
      providerLabel: "fireworks",
    });
  }

  // xai
  const apiKey = args.env.XAI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing XAI_API_KEY.");
  }
  return await generateWithOpenAICompatible({
    pokemon: args.pokemon,
    apiKey,
    model: args.options.model,
    baseUrl: "https://api.x.ai/v1",
    providerLabel: "xai",
  });
}
