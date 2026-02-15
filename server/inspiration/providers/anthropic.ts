import { buildInspirationPrompt } from "../prompt.js";
import { coerceInspirationResult, parseJsonObjectFromText } from "../parse.js";
import type { InspirationPokemon, InspirationResult } from "../types.js";

export async function generateWithAnthropic(args: {
  pokemon: InspirationPokemon;
  apiKey: string;
  model: string;
}): Promise<InspirationResult> {
  const prompt = buildInspirationPrompt(args.pokemon);

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": args.apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: args.model,
      max_tokens: 300,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(
      `Anthropic request failed (${response.status}): ${errText.slice(0, 500)}`
    );
  }

  const data: any = await response.json();
  const text = data?.content?.find((c: any) => c?.type === "text")?.text ?? "";
  const parsed = parseJsonObjectFromText(text);
  const result = coerceInspirationResult(parsed);
  if (!result) {
    console.warn("[llm] anthropic invalid", {
      model: args.model,
    });
    throw new Error("Anthropic returned an invalid JSON payload.");
  }
  console.info("[llm] anthropic ok", { model: args.model, ...result });

  return result;
}
