import type { InspirationResult } from "./types.js";

export function parseJsonObjectFromText(text: string): unknown {
  const cleanText = String(text)
    .replace(/```json|```/g, "")
    .trim();
  try {
    return JSON.parse(cleanText);
  } catch {
    const match = cleanText.match(/\{[\s\S]*\}/);
    if (!match) {
      return null;
    }
    return JSON.parse(match[0]);
  }
}

export function coerceInspirationResult(
  value: unknown
): InspirationResult | null {
  const obj = value as any;
  const traits = typeof obj?.traits === "string" ? obj.traits.trim() : "";
  const verse = typeof obj?.verse === "string" ? obj.verse.trim() : "";
  if (!traits || !verse) {
    return null;
  }
  return { traits, verse };
}
