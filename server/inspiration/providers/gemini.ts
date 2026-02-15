import { buildInspirationPrompt } from "../prompt";
import { coerceInspirationResult, parseJsonObjectFromText } from "../parse";
import type { InspirationPokemon, InspirationResult } from "../types";

export async function generateWithGemini(args: {
  pokemon: InspirationPokemon;
  apiKey: string;
  model: string;
}): Promise<InspirationResult> {
  const prompt = buildInspirationPrompt(args.pokemon);

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    args.model
  )}:generateContent?key=${encodeURIComponent(args.apiKey)}`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 300,
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(
      `Gemini request failed (${response.status}): ${errText.slice(0, 500)}`
    );
  }

  const data: any = await response.json();
  const text =
    data?.candidates?.[0]?.content?.parts
      ?.map((p: any) => p?.text ?? "")
      .join("") ?? "";
  const parsed = parseJsonObjectFromText(text);
  const result = coerceInspirationResult(parsed);
  console.info("[llm] gemini response", {
    model: args.model,
    traits: result?.traits ?? null,
    verse: result?.verse ?? null,
  });
  if (!result) {
    throw new Error("Gemini returned an invalid JSON payload.");
  }
  console.info("[llm] gemini parsed", { model: args.model, ...result });
  return result;
}
