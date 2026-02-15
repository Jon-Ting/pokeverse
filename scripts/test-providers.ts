import {
  generateInspiration,
  ALLOWED_MODELS,
} from "../server/inspiration/registry.js";
import type {
  ProviderId,
  InspirationPokemon,
} from "../server/inspiration/types.js";

// This list should be kept in sync with the providers from `server/inspiration/registry.ts`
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

// Use a minimal, static Pokémon object to reduce token consumption.
const minimalPokemon: InspirationPokemon = {
  name: "Test",
  types: ["Test"],
  description: "A test creature.",
  abilities: [],
};

async function testProviders() {
  console.log("🧪 Starting full LLM model test...");
  console.log("-------------------------------------------------");
  console.log("This script will test every allowed model for each provider.");
  console.log(
    "Ensure your .env file (or environment) has the required API keys."
  );
  console.log("-------------------------------------------------");

  // Load environment variables from .env file
  try {
    const dotenv = await import("dotenv");
    dotenv.config();
  } catch (e) {
    console.warn(
      "Could not load dotenv. Please ensure environment variables are set manually."
    );
  }

  for (const provider of supportedProviders) {
    console.log(`\n▶️  Testing Provider: ${provider.toUpperCase()}`);

    const apiKeyEnvVar = `${provider.toUpperCase()}_API_KEY`;
    if (!process.env[apiKeyEnvVar]) {
      console.log(
        `   🟡 SKIPPED: Environment variable ${apiKeyEnvVar} is not set.`
      );
      continue;
    }

    const modelsToTest = ALLOWED_MODELS[provider] || [];
    if (modelsToTest.length === 0) {
      console.log(`   - No models found for provider ${provider}.`);
      continue;
    }

    for (const model of modelsToTest) {
      console.log(`   ▶︎ Testing Model: ${model}`);

      const mockEnv = {
        ...process.env,
      } as NodeJS.ProcessEnv;

      try {
        const options = { provider, model };

        // Call the inspiration generator
        const result = await generateInspiration({
          pokemon: minimalPokemon,
          options,
          env: mockEnv,
        });

        if (result && result.verse && result.verse.length > 0) {
          console.log(`     ✅ SUCCESS: Received a valid response.`);
          console.log(
            `     - Preview: "${result.verse
              .substring(0, 40)
              .replace(/\n/g, " ")}..."`
          );
        } else {
          console.error(
            `     ❌ FAILED: Provider returned an empty or invalid response.`
          );
        }
      } catch (error) {
        const err = error as Error;
        if (
          err.message.includes("402") &&
          err.message.toLowerCase().includes("insufficient balance")
        ) {
          console.log(
            `     🟡 SKIPPED (Insufficient Balance): Could not verify model due to billing issue.`
          );
        } else {
          console.error(
            `     ❌ FAILED: An error occurred during the API call.`
          );
          console.error(`     - Error: ${err.message}`);
        }
      }
    }
  }
  console.log("\n-------------------------------------------------");
  console.log("✅ All model tests finished.");
  console.log("-------------------------------------------------");
}

testProviders();
