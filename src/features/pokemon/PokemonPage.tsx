import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { Loader2, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import StatBar from "@/features/pokemon/components/StatBar";
import ExpandableSection from "@/features/pokemon/components/ExpandableSection";

interface Ability {
  name: string;
  description: string;
}

interface EvolutionPokemon {
  name: string;
  image: string;
}

interface Pokemon {
  name: string;
  image: string;
  description: string;
  types: string[];
  abilities: Ability[];
  stats: {
    hp: number;
    attack: number;
    defense: number;
    spAtk: number;
    spDef: number;
    speed: number;
  };
  height: number;
  weight: number;
  evolution: {
    from: EvolutionPokemon | undefined;
    to: EvolutionPokemon[];
  };
}

interface BibleVerse {
  text: string;
  reference: string;
  traits?: string;
}

/**
 * Design Philosophy: Christian Turquoise Spirituality
 * - Ethereal, layered translucency with soft turquoise gradients
 * - Christian symbolism through trinity knots and Celtic crosses
 * - Calming color transitions (turquoise to teal)
 * - Gentle animations and meditative atmosphere
 * - Interactive elements reveal deeper Pokémon insights
 */

// Function to convert gender suffixes to symbols
const formatPokemonName = (name: string): string => {
  return name
    .replace(/-m$/, " ♂")
    .replace(/-f$/, " ♀")
    .split("-")
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

// Type color mapping
const typeColors: Record<string, { bg: string; text: string; border: string }> =
  {
    fire: { bg: "bg-red-100", text: "text-red-700", border: "border-red-300" },
    water: {
      bg: "bg-blue-100",
      text: "text-blue-700",
      border: "border-blue-300",
    },
    grass: {
      bg: "bg-green-100",
      text: "text-green-700",
      border: "border-green-300",
    },
    electric: {
      bg: "bg-yellow-100",
      text: "text-yellow-700",
      border: "border-yellow-300",
    },
    ice: {
      bg: "bg-cyan-100",
      text: "text-cyan-700",
      border: "border-cyan-300",
    },
    fighting: {
      bg: "bg-orange-100",
      text: "text-orange-700",
      border: "border-orange-300",
    },
    poison: {
      bg: "bg-purple-100",
      text: "text-purple-700",
      border: "border-purple-300",
    },
    ground: {
      bg: "bg-amber-100",
      text: "text-amber-700",
      border: "border-amber-300",
    },
    flying: {
      bg: "bg-sky-100",
      text: "text-sky-700",
      border: "border-sky-300",
    },
    psychic: {
      bg: "bg-pink-100",
      text: "text-pink-700",
      border: "border-pink-300",
    },
    bug: {
      bg: "bg-lime-100",
      text: "text-lime-700",
      border: "border-lime-300",
    },
    rock: {
      bg: "bg-stone-100",
      text: "text-stone-700",
      border: "border-stone-300",
    },
    ghost: {
      bg: "bg-indigo-100",
      text: "text-indigo-700",
      border: "border-indigo-300",
    },
    dragon: {
      bg: "bg-violet-100",
      text: "text-violet-700",
      border: "border-violet-300",
    },
    dark: {
      bg: "bg-slate-100",
      text: "text-slate-700",
      border: "border-slate-300",
    },
    steel: {
      bg: "bg-slate-200",
      text: "text-slate-800",
      border: "border-slate-400",
    },
    fairy: {
      bg: "bg-rose-100",
      text: "text-rose-700",
      border: "border-rose-300",
    },
    normal: {
      bg: "bg-gray-100",
      text: "text-gray-700",
      border: "border-gray-300",
    },
  };

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import {
  BIBLE_APIS,
  fetchVerse,
  fetchVerseByReference,
  VERSE_SOURCE_OPTIONS,
} from "@/features/verse/api/bibleService";
import {
  fetchLlmDefaults,
  fetchPokemonInspiration,
  type LlmProviderId,
} from "@/features/verse/api/inspirationService";

const LLM_PROVIDER_OPTIONS: Array<{ value: LlmProviderId; label: string }> = [
  { value: "groq", label: "Groq" },
  { value: "fireworks", label: "Fireworks" },
  { value: "cohere", label: "Cohere" },
  { value: "mistral", label: "Mistral" },
  { value: "anthropic", label: "Anthropic" },
  { value: "openai", label: "OpenAI" },
  { value: "gemini", label: "Google Gemini" },
  { value: "xai", label: "xAI" },
  { value: "deepseek", label: "DeepSeek" },
];

const LLM_MODEL_OPTIONS: Record<
  LlmProviderId,
  Array<{ value: string; label: string }>
> = {
  groq: [
    { value: "llama-3.1-8b-instant", label: "llama-3.1-8b-instant" },
    { value: "llama-3.3-70b-versatile", label: "llama-3.3-70b-versatile" },
    { value: "openai/gpt-oss-20b", label: "openai/gpt-oss-20b" },
  ],
  fireworks: [
    {
      value: "accounts/fireworks/models/qwen3-8b",
      label: "accounts/fireworks/models/qwen3-8b",
    },
    {
      value: "accounts/fireworks/models/deepseek-v3p2",
      label: "accounts/fireworks/models/deepseek-v3p2",
    },
    {
      value: "accounts/fireworks/models/kimi-k2-instruct-0905",
      label: "accounts/fireworks/models/kimi-k2-instruct-0905",
    },
  ],
  cohere: [
    { value: "command-r-08-2024", label: "command-r-08-2024" },
    { value: "command-r-plus-08-2024", label: "command-r-plus-08-2024" },
    { value: "command-r7b-12-2024", label: "command-r7b-12-2024" },
  ],
  mistral: [
    { value: "open-mistral-nemo-2407", label: "open-mistral-nemo-2407" },
    { value: "mistral-small-2503", label: "mistral-small-2503" },
    { value: "mistral-small-latest", label: "mistral-small-latest" },
  ],
  anthropic: [
    { value: "claude-3-haiku-20240307", label: "claude-3-haiku-20240307" },
    { value: "claude-3-5-haiku-20241022", label: "claude-3-5-haiku-20241022" },
    { value: "claude-haiku-4-5-20251001", label: "claude-haiku-4-5-20251001" },
  ],
  openai: [
    { value: "gpt-4o-mini", label: "gpt-4o-mini" },
    { value: "gpt-4.1-mini", label: "gpt-4.1-mini" },
    { value: "gpt-4o", label: "gpt-4o" },
  ],
  gemini: [
    { value: "gemini-2.0-flash", label: "gemini-2.0-flash" },
    { value: "gemini-2.5-flash-lite", label: "gemini-2.5-flash-lite" },
  ],
  xai: [
    { value: "grok-4-fast", label: "grok-4-fast" },
    { value: "grok-4-fast-reasoning", label: "grok-4-fast-reasoning" },
  ],
  deepseek: [
    { value: "deepseek-chat", label: "deepseek-chat" },
    { value: "deepseek-v3.2-exp", label: "deepseek-v3.2-exp" },
    { value: "deepseek-v2", label: "deepseek-v2" },
  ],
};

const capitalizeSentenceStart = (input: string): string => {
  const text = typeof input === "string" ? input.trim() : "";
  if (!text) {
    return "";
  }
  return text.replace(/^([“"']*)([a-z])/, (_, prefix: string, ch: string) => {
    return `${prefix}${ch.toUpperCase()}`;
  });
};

export default function PokemonPage() {
  const [pokemon, setPokemon] = useState<Pokemon | null>(null);
  const [verse, setVerse] = useState<BibleVerse | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    () => new Set()
  );
  const [verseAPI, setVerseAPI] =
    useState<keyof typeof BIBLE_APIS>("OUR_MANNA");
  const [llmProvider, setLlmProvider] = useState<LlmProviderId>("groq");
  const [llmModel, setLlmModel] = useState<string>(
    LLM_MODEL_OPTIONS.groq[0].value
  );
  const [matchedVerseError, setMatchedVerseError] = useState<string>("");
  const llmChooserEnabled =
    import.meta.env.DEV || import.meta.env.VITE_ENABLE_LLM_CHOOSER === "true";

  useEffect(() => {
    if (!llmChooserEnabled) {
      return;
    }
    let cancelled = false;
    fetchLlmDefaults()
      .then(defaults => {
        if (cancelled) {
          return;
        }
        if (
          defaults.provider in LLM_MODEL_OPTIONS &&
          Array.isArray(LLM_MODEL_OPTIONS[defaults.provider]) &&
          LLM_MODEL_OPTIONS[defaults.provider].some(o => o.value === defaults.model)
        ) {
          setLlmProvider(defaults.provider);
          setLlmModel(defaults.model);
          return;
        }
        if (defaults.provider in LLM_MODEL_OPTIONS) {
          setLlmProvider(defaults.provider);
          setLlmModel(LLM_MODEL_OPTIONS[defaults.provider][0].value);
        }
      })
      .catch(() => {
        // If defaults can't be loaded, keep the local fallback (groq + first model).
      });
    return () => {
      cancelled = true;
    };
  }, [llmChooserEnabled]);

  useEffect(() => {
    if (!LLM_MODEL_OPTIONS[llmProvider].some(o => o.value === llmModel)) {
      setLlmModel(LLM_MODEL_OPTIONS[llmProvider][0].value);
    }
  }, [llmProvider, llmModel]);

  const toggleExpandedSection = (id: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Personality traits mapped to Pokémon characteristics
  const personalityTraits: Record<string, string> = {
    fire: "bold and passionate",
    water: "calm, adaptable, and full of grace",
    grass: "grounded and nurturing",
    electric: "energetic and radiant",
    psychic: "intuitive and wise",
    dragon: "powerful and majestic",
    fairy: "magical and kind",
    dark: "mysterious and introspective",
    steel: "strong and resilient",
    flying: "free-spirited and soaring",
    ground: "stable and dependable",
    rock: "solid and enduring",
    bug: "detail-oriented and industrious",
    ghost: "ethereal and transformative",
    ice: "cool and composed",
    normal: "balanced and authentic",
  };

  const fetchPokemon = async (api: keyof typeof BIBLE_APIS) => {
    setLoading(true);
    setExpandedSections(new Set());
    setMatchedVerseError("");
    try {
      // Fetch random Pokémon
      const randomId = Math.floor(Math.random() * 1025) + 1;
      const pokemonRes = await fetch(
        `https://pokeapi.co/api/v2/pokemon/${randomId}`
      );

      if (!pokemonRes.ok) {
        throw new Error(`Pokémon API error: ${pokemonRes.status}`);
      }

      const pokemonData = await pokemonRes.json();

      // Get Pokémon species for description and evolution
      const speciesRes = await fetch(pokemonData.species.url);
      const speciesData = await speciesRes.json();

      // Extract flavor text (description)
      const flavorText =
        speciesData.flavor_text_entries.find(
          (entry: any) => entry.language.name === "en"
        )?.flavor_text || "A mysterious Pokémon.";

      // Get evolution chain with images
      let evolution: {
        from: EvolutionPokemon | undefined;
        to: EvolutionPokemon[];
      } = { from: undefined, to: [] };
      try {
        const evolutionRes = await fetch(speciesData.evolution_chain.url);
        const evolutionData = await evolutionRes.json();

        const getPokemonImage = async (
          pokemonName: string
        ): Promise<string> => {
          try {
            const res = await fetch(
              `https://pokeapi.co/api/v2/pokemon/${pokemonName}`
            );
            const data = await res.json();
            return (
              data.sprites.other["official-artwork"].front_default ||
              data.sprites.front_default ||
              ""
            );
          } catch {
            return "";
          }
        };

        const parseEvolution = async (
          chain: any
        ): Promise<{
          from: EvolutionPokemon | undefined;
          to: EvolutionPokemon[];
        }> => {
          const result: {
            from: EvolutionPokemon | undefined;
            to: EvolutionPokemon[];
          } = { from: undefined, to: [] };
          if (chain.species.name === pokemonData.name) {
            if (chain.evolves_to && chain.evolves_to.length > 0) {
              for (const e of chain.evolves_to) {
                const image = await getPokemonImage(e.species.name);
                result.to.push({
                  name: formatPokemonName(e.species.name),
                  image: image,
                });
              }
            }
          } else {
            for (const evolved of chain.evolves_to) {
              if (evolved.species.name === pokemonData.name) {
                const image = await getPokemonImage(chain.species.name);
                result.from = {
                  name: formatPokemonName(chain.species.name),
                  image: image,
                };
                break;
              }
              const nested = await parseEvolution(evolved);
              if (nested.from || nested.to?.length) {
                return nested;
              }
            }
          }
          return result;
        };

        evolution = await parseEvolution(evolutionData.chain);
      } catch (e) {
        console.log("Could not fetch evolution chain");
      }

      // Determine personality based on type
      const type = pokemonData.types[0].type.name;
      const trait = personalityTraits[type] || "unique and special";

      let verseData: { text: string; reference: string } | null = null;
      let inspiredTraits: string | undefined = undefined;

      if (api === "MATCHED") {
        try {
          const inspiration = await fetchPokemonInspiration(
            {
              name: formatPokemonName(pokemonData.name),
              types: pokemonData.types.map((t: any) => t.type.name),
              description: flavorText.replace(/\f/g, " "),
              abilities: pokemonData.abilities.map((a: any) => a.ability.name),
            },
            llmChooserEnabled ? { provider: llmProvider, model: llmModel } : undefined
          );

          inspiredTraits = inspiration.traits;
          verseData = await fetchVerseByReference(inspiration.verse);
        } catch (e) {
          console.error("AI inspiration failed, falling back:", e);
          verseData = null;
          inspiredTraits = undefined;
          setMatchedVerseError(
            "Could not fetch a matched verse. Check your API key and try again."
          );
        }
      }

      if (api !== "MATCHED") {
        verseData = await fetchVerse(api);
      }

      setPokemon({
        name: formatPokemonName(pokemonData.name),
        image:
          pokemonData.sprites.other["official-artwork"].front_default ||
          pokemonData.sprites.front_default,
        description: flavorText.replace(/\f/g, " "),
        types: pokemonData.types.map((t: any) => t.type.name),
        abilities: await Promise.all(
          pokemonData.abilities.map(async (a: any) => {
            try {
              const abilityRes = await fetch(a.ability.url);
              const abilityData = await abilityRes.json();
              const description =
                abilityData.effect_entries.find(
                  (e: any) => e.language.name === "en"
                )?.effect || "No description available.";
              return {
                name: a.ability.name
                  .split("-")
                  .map(
                    (word: string) =>
                      word.charAt(0).toUpperCase() + word.slice(1)
                  )
                  .join(" "),
                description: description,
              };
            } catch {
              return {
                name: a.ability.name
                  .split("-")
                  .map(
                    (word: string) =>
                      word.charAt(0).toUpperCase() + word.slice(1)
                  )
                  .join(" "),
                description: "No description available.",
              };
            }
          })
        ),
        stats: {
          hp: pokemonData.stats[0].base_stat,
          attack: pokemonData.stats[1].base_stat,
          defense: pokemonData.stats[2].base_stat,
          spAtk: pokemonData.stats[3].base_stat,
          spDef: pokemonData.stats[4].base_stat,
          speed: pokemonData.stats[5].base_stat,
        },
        height: pokemonData.height / 10,
        weight: pokemonData.weight / 10,
        evolution,
      });

      if (verseData) {
        setVerse({
          text: verseData.text,
          reference: verseData.reference,
          traits: inspiredTraits ? capitalizeSentenceStart(inspiredTraits) : undefined,
        });
      } else {
        setVerse(null);
      }

      const pokemonName = formatPokemonName(pokemonData.name);
      setMessage(
        `Look at what we found — ${pokemonName}!\n${trait.charAt(0).toUpperCase() + trait.slice(1)} — just like you!`
      );
    } catch (error) {
      console.error("Error fetching data:", error);
      setMessage("Unable to fetch Pokémon. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPokemon(verseAPI);
  }, [verseAPI]);

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Hero Background */}
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: "url(/images/hero-bg.png)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/60 to-background/80 z-1" />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 py-8">
        {/* Header */}
        <div className="text-center mb-6 md:mb-2 animate-fade-in">
          <div className="flex items-center justify-center gap-2 mb-8">
            <div className="w-[min(90vw,28rem)] h-42 md:h-48 overflow-hidden">
              <img
                src="/images/logo-no-bg.png"
                alt="PokéVerse"
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>
          <p className="text-lg text-muted-foreground font-light">
            Be inspired by a Pokémon and a Bible verse!
          </p>
        </div>

        {/* Main Card */}
        <Card className="w-full max-w-2xl backdrop-blur-sm bg-white/80 border-2 border-secondary/30 shadow-2xl overflow-hidden">
          <div className="p-8 md:p-12">
            {/* Pokémon Display */}
            {pokemon && (
              <div className="text-center mb-8 animate-fade-in">
                <div className="relative inline-block mb-6">
                  {/* Glowing orb effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-secondary to-accent rounded-full blur-2xl opacity-40 -z-10" />
                  <img
                    src={pokemon.image}
                    alt={pokemon.name}
                    className="w-48 h-48 md:w-64 md:h-64 object-contain mx-auto drop-shadow-lg"
                  />
                </div>
                <h2 className="text-4xl md:text-5xl font-serif font-bold text-primary mb-2">
                  {pokemon.name}
                </h2>
                <p className="text-sm text-muted-foreground italic mb-6">
                  {pokemon.description}
                </p>

                {/* Type Badges */}
                <div className="flex flex-wrap gap-2 justify-center mb-6">
                  {pokemon.types.map(type => {
                    const colors = typeColors[type] || typeColors.normal;
                    return (
                      <span
                        key={type}
                        className={`px-3 py-1 rounded-full text-sm font-semibold border ${colors.bg} ${colors.text} ${colors.border}`}
                      >
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </span>
                    );
                  })}
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-3 gap-3 mb-6 text-sm">
                  <div className="bg-secondary/10 rounded-lg p-3">
                    <p className="text-muted-foreground">Height</p>
                    <p className="font-semibold text-primary">
                      {pokemon.height}m
                    </p>
                  </div>
                  <div className="bg-secondary/10 rounded-lg p-3">
                    <p className="text-muted-foreground">Weight</p>
                    <p className="font-semibold text-primary">
                      {pokemon.weight}kg
                    </p>
                  </div>
                  <div className="bg-secondary/10 rounded-lg p-3">
                    <p className="text-muted-foreground">Abilities</p>
                    <p className="font-semibold text-primary">
                      {pokemon.abilities.length}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Message */}
            {message && (
              <div className="bg-gradient-to-r from-secondary/10 to-accent/10 rounded-2xl p-6 mb-8 border border-secondary/20 animate-fade-in">
                <p className="text-lg text-foreground leading-relaxed whitespace-pre-line text-center">
                  {message}
                </p>
              </div>
            )}

            {/* Expandable Sections */}
            {pokemon && !loading && (
              <div className="mb-8 space-y-2">
                {/* Stats Section */}
                <ExpandableSection
                  title="📊 Base Stats"
                  id="stats"
                  isExpanded={expandedSections.has("stats")}
                  onToggle={() => toggleExpandedSection("stats")}
                >
                  <div className="space-y-4">
                    <StatBar label="HP" value={pokemon.stats.hp} />
                    <StatBar label="Attack" value={pokemon.stats.attack} />
                    <StatBar label="Defense" value={pokemon.stats.defense} />
                    <StatBar label="Sp. Atk" value={pokemon.stats.spAtk} />
                    <StatBar label="Sp. Def" value={pokemon.stats.spDef} />
                    <StatBar label="Speed" value={pokemon.stats.speed} />
                  </div>
                </ExpandableSection>

                {/* Abilities Section */}
                <ExpandableSection
                  title="✨ Abilities"
                  id="abilities"
                  isExpanded={expandedSections.has("abilities")}
                  onToggle={() => toggleExpandedSection("abilities")}
                >
                  <div className="space-y-2">
                    {pokemon.abilities.map((ability, idx) => (
                      <div
                        key={idx}
                        className="bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg p-3 border border-primary/20"
                      >
                        <p className="font-medium text-foreground">
                          {ability.name}
                        </p>
                        <p className="text-sm text-muted-foreground mt-1">
                          {ability.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </ExpandableSection>

                {/* Evolution Section */}
                {(pokemon.evolution.from ||
                  (pokemon.evolution.to &&
                    pokemon.evolution.to.length > 0)) && (
                  <ExpandableSection
                    title="🔄 Evolution"
                    id="evolution"
                    isExpanded={expandedSections.has("evolution")}
                    onToggle={() => toggleExpandedSection("evolution")}
                  >
                    <div className="space-y-3">
                      {pokemon.evolution.from && (
                        <div>
                          <p className="text-sm text-muted-foreground mb-2">
                            Evolves from:
                          </p>
                          {pokemon.evolution.from.image && (
                            <img
                              src={pokemon.evolution.from.image}
                              alt={pokemon.evolution.from.name}
                              className="w-16 h-16 object-contain mb-2"
                            />
                          )}
                          <p className="font-semibold text-foreground">
                            {pokemon.evolution.from.name}
                          </p>
                        </div>
                      )}
                      {pokemon.evolution.to &&
                        pokemon.evolution.to.length > 0 && (
                          <div>
                            <p className="text-sm text-muted-foreground mb-2">
                              Evolves into:
                            </p>
                            <div className="space-y-2">
                              {pokemon.evolution.to.map((evo, idx) => (
                                <div key={idx}>
                                  {evo.image && (
                                    <img
                                      src={evo.image}
                                      alt={evo.name}
                                      className="w-16 h-16 object-contain mb-2"
                                    />
                                  )}
                                  <p className="font-semibold text-foreground">
                                    {evo.name}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                    </div>
                  </ExpandableSection>
                )}
              </div>
            )}

            {/* Bible Verse */}
            {verse && (
              <div
                className="rounded-2xl p-8 mb-8 border-2 border-accent/30 animate-fade-in"
                style={{
                  backgroundImage: "url(/images/card-accent.png)",
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              >
                <div className="bg-white/90 backdrop-blur-sm rounded-xl p-6">
                  {verse.traits && (
                    <p className="text-sm text-muted-foreground mb-4 italic text-center">
                      {verse.traits}
                    </p>
                  )}
                  <p className="text-lg text-foreground leading-relaxed mb-4 font-serif italic">
                    "{verse.text}"
                  </p>
                  <p className="text-right text-sm font-accent text-primary font-semibold">
                    — {verse.reference}
                  </p>
                </div>
              </div>
            )}

            {/* Loading State */}
            {loading && (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
                <p className="text-muted-foreground">
                  Discovering our Pokémon and Bible verse...
                </p>
              </div>
            )}

            {/* Verse Source Selector */}
            <div className="flex flex-col items-center mb-4">
              <p className="text-sm font-medium text-muted-foreground mb-2">
                Bible Verse Source
              </p>
              <Select
                onValueChange={(value: keyof typeof BIBLE_APIS) =>
                  setVerseAPI(value)
                }
                defaultValue={verseAPI}
              >
                <SelectTrigger className="w-[280px] relative justify-center [&_[data-slot=select-value]]:w-full [&_[data-slot=select-value]]:justify-center [&_[data-slot=select-value]]:text-center [&_svg]:absolute [&_svg]:right-3">
                  <SelectValue placeholder="Bible Verse Source" />
                </SelectTrigger>
                <SelectContent>
                  {VERSE_SOURCE_OPTIONS.map(opt => (
                    <SelectItem
                      key={opt.value}
                      value={opt.value}
                      className="justify-center text-center px-8"
                    >
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {verseAPI === "MATCHED" && (
                <div className="mt-4 w-[280px] space-y-3">
                  {llmChooserEnabled && (
                    <>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-2 text-center">
                          LLM Provider
                        </p>
                        <Select
                          onValueChange={(value: LlmProviderId) =>
                            setLlmProvider(value)
                          }
                          value={llmProvider}
                        >
                          <SelectTrigger className="w-full relative justify-center [&_[data-slot=select-value]]:w-full [&_[data-slot=select-value]]:justify-center [&_[data-slot=select-value]]:text-center [&_svg]:absolute [&_svg]:right-3">
                            <SelectValue placeholder="LLM Provider" />
                          </SelectTrigger>
                          <SelectContent>
                            {LLM_PROVIDER_OPTIONS.map(opt => (
                              <SelectItem
                                key={opt.value}
                                value={opt.value}
                                className="justify-center text-center px-8"
                              >
                                {opt.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-2 text-center">
                          LLM Model
                        </p>
                        <Select
                          onValueChange={(value: string) => setLlmModel(value)}
                          value={llmModel}
                        >
                          <SelectTrigger className="w-full relative justify-center [&_[data-slot=select-value]]:w-full [&_[data-slot=select-value]]:justify-center [&_[data-slot=select-value]]:text-center [&_svg]:absolute [&_svg]:right-3">
                            <SelectValue placeholder="LLM Model" />
                          </SelectTrigger>
                          <SelectContent>
                            {LLM_MODEL_OPTIONS[llmProvider].map(opt => (
                              <SelectItem
                                key={opt.value}
                                value={opt.value}
                                className="justify-center text-center px-8"
                              >
                                {opt.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </>
                  )}

                  {matchedVerseError && (
                    <p className="text-xs text-red-600 text-center">
                      {matchedVerseError}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Button */}
            <Button
              onClick={() => fetchPokemon(verseAPI)}
              disabled={loading}
              className="w-full py-6 text-lg font-semibold bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white rounded-xl transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Loading...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" />
                  Another Pokémon and Bible verse!
                </>
              )}
            </Button>
          </div>
        </Card>

        {/* Footer */}
        <div className="mt-12 text-center text-sm text-muted-foreground">
          <p>
            Pokémon data from{" "}
            <a
              href="https://pokeapi.co"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              PokeAPI
            </a>
            {" • "}Bible verses from{" "}
            <a
              href="https://bible-api.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Bible API
            </a>{" "}
            or{" "}
            <a
              href="https://beta.ourmanna.com/api/v1/get"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              OurManna
            </a>
          </p>
        </div>
      </div>

      {/* Animations */}
      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.8s ease-out forwards;
        }
      `}</style>
    </div>
  );
}
