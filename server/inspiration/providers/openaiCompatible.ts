import { buildInspirationPrompt } from "../prompt.js";
import { coerceInspirationResult, parseJsonObjectFromText } from "../parse.js";
import type { InspirationPokemon, InspirationResult } from "../types.js";

export async function generateWithOpenAICompatible(args: {
  pokemon: InspirationPokemon;
  apiKey: string;
  model: string;
  baseUrl: string;
  providerLabel: string;
}): Promise<InspirationResult> {
  const prompt = buildInspirationPrompt(args.pokemon);
  const url = `${args.baseUrl.replace(/\/$/, "")}/chat/completions`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${args.apiKey}`,
    },
    body: JSON.stringify({
      model: args.model,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(
      `${args.providerLabel} request failed (${response.status}): ${errText.slice(0, 500)}`
    );
  }

  const data: any = await response.json();
  const text = data?.choices?.[0]?.message?.content ?? "";
  const parsed = parseJsonObjectFromText(text);
  const result = coerceInspirationResult(parsed);
  if (!result) {
    console.warn(`[llm] ${args.providerLabel} invalid`, {
      model: args.model,
    });
    throw new Error(`${args.providerLabel} returned an invalid JSON payload.`);
  }
  console.info(`[llm] ${args.providerLabel} ok`, {
    model: args.model,
    ...result,
  });

  return result;
}
