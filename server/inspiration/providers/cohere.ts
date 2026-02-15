import { buildInspirationPrompt } from "../prompt";
import { coerceInspirationResult, parseJsonObjectFromText } from "../parse";
import type { InspirationPokemon, InspirationResult } from "../types";

export async function generateWithCohere(args: {
  pokemon: InspirationPokemon;
  apiKey: string;
  model: string;
}): Promise<InspirationResult> {
  const prompt = buildInspirationPrompt(args.pokemon);

  const response = await fetch("https://api.cohere.com/v1/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${args.apiKey}`,
    },
    body: JSON.stringify({
      model: args.model,
      message: prompt,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(
      `Cohere request failed (${response.status}): ${errText.slice(0, 500)}`
    );
  }

  const data: any = await response.json();
  const text = data?.text ?? "";
  const parsed = parseJsonObjectFromText(text);
  const result = coerceInspirationResult(parsed);
  console.info("[llm] cohere response", {
    model: args.model,
    traits: result?.traits ?? null,
    verse: result?.verse ?? null,
  });
  if (!result) {
    throw new Error("Cohere returned an invalid JSON payload.");
  }
  console.info("[llm] cohere parsed", { model: args.model, ...result });

  return result;
}
