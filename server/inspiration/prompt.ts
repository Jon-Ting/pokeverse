import type { InspirationPokemon } from "./types.js";

export function buildInspirationPrompt(pokemon: InspirationPokemon): string {
  return `You are helping create inspirational content. Given this Pokémon:
Name: ${pokemon.name}
Types: ${pokemon.types.join(", ")}
Description: ${pokemon.description}
Abilities: ${pokemon.abilities.join(", ")}

Analyze the Pokémon's characteristics and find ONE most relevant Bible verse that connects to its traits (like courage, perseverance, strength, wisdom, protection, growth, etc.).

Respond ONLY with a JSON object in this exact format (no markdown, no backticks):
{
  "traits": "brief description of the Pokémon's key spiritual traits",
  "verse": "book chapter:verse format, e.g., John 3:16"
}

Choose verses that are encouraging and inspirational. Be specific with the verse reference.`;
}
