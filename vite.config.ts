import { jsxLocPlugin } from "@builder.io/vite-plugin-jsx-loc";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "path";
import { defineConfig, loadEnv } from "vite";
import type { Plugin } from "vite";
import {
  generateInspiration,
  resolveProviderOptionsFromEnv,
  validateProviderModel,
} from "./server/inspiration/registry";
import type { InspirationPokemon } from "./server/inspiration/types";

function inspirationApiPlugin(env: Record<string, string>, mode: string): Plugin {
  return {
    name: "pokeverse-inspiration-api",
    configureServer(server) {
      server.middlewares.use("/api/inspiration", async (req, res) => {
        const startedAt = Date.now();
        const pathname = (req.url || "/").split("?")[0] || "/";

        const sendJson = (statusCode: number, payload: unknown) => {
          res.statusCode = statusCode;
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.end(JSON.stringify(payload));
        };

        const mergedEnv = { ...process.env, ...env } as NodeJS.ProcessEnv;
        const optionsFromEnv = resolveProviderOptionsFromEnv(mergedEnv);
        const allowOverrides =
          mode !== "production" &&
          (typeof env.ALLOW_LLM_OVERRIDES !== "string" ||
            env.ALLOW_LLM_OVERRIDES.trim() !== "false");
        const overrideToken =
          typeof env.LLM_OVERRIDE_TOKEN === "string"
            ? env.LLM_OVERRIDE_TOKEN.trim()
            : "";
        const overrideTokenHeader =
          typeof req.headers["x-llm-override-token"] === "string"
            ? req.headers["x-llm-override-token"].trim()
            : "";

        if (req.method === "GET" && pathname === "/options") {
          return sendJson(200, {
            ...optionsFromEnv,
            allowOverrides,
            overrideTokenRequired: Boolean(overrideToken),
          });
        }

        if (pathname !== "/" && pathname !== "") {
          return sendJson(404, { error: "Not Found" });
        }

        if (req.method !== "POST") {
          res.setHeader("Allow", "POST");
          return sendJson(405, { error: "Method Not Allowed" });
        }

        try {
          const chunks: Buffer[] = [];
          for await (const chunk of req) {
            chunks.push(Buffer.from(chunk));
          }
          const raw = Buffer.concat(chunks).toString("utf8");
          const body = raw ? JSON.parse(raw) : {};

          const pokemon = body?.pokemon ?? {};
          const name =
            typeof pokemon?.name === "string" ? pokemon.name.trim() : "";
          const description =
            typeof pokemon?.description === "string"
              ? pokemon.description.trim()
              : "";
          const types = Array.isArray(pokemon?.types)
            ? pokemon.types
                .filter((t: unknown) => typeof t === "string")
                .map((t: string) => t.trim())
            : [];
          const abilities = Array.isArray(pokemon?.abilities)
            ? pokemon.abilities
                .filter((a: unknown) => typeof a === "string")
                .map((a: string) => a.trim())
            : [];

          console.info("[api] /api/inspiration", {
            name,
            types,
            abilitiesCount: abilities.length,
          });

          if (!name || !description || types.length === 0) {
            return sendJson(400, { error: "Invalid pokemon payload." });
          }

          const providerRaw =
            typeof body?.provider === "string" ? body.provider.trim() : "";
          const modelRaw =
            typeof body?.model === "string" ? body.model.trim() : "";
          const wantsOverride = Boolean(providerRaw || modelRaw);
          const canOverride =
            wantsOverride &&
            allowOverrides &&
            (!overrideToken || overrideTokenHeader === overrideToken);

          if (wantsOverride && !canOverride) {
            console.info("[api] /api/inspiration override ignored", {
              reason: !allowOverrides
                ? "overrides-disabled"
                : overrideToken
                  ? "missing-or-invalid-token"
                  : "unknown",
            });
          }

          const options = canOverride
            ? {
                provider: (providerRaw || optionsFromEnv.provider) as any,
                model: modelRaw || optionsFromEnv.model,
              }
            : optionsFromEnv;

          const invalid = validateProviderModel(options as any);
          if (invalid) {
            return sendJson(400, { error: invalid });
          }
          const pokemonInput: InspirationPokemon = {
            name,
            types,
            description,
            abilities,
          };

          let traits: string;
          let verse: string;
          try {
            const result = await generateInspiration({
              pokemon: pokemonInput,
              options,
              env: mergedEnv,
            });
            traits = result.traits;
            verse = result.verse;
          } catch (e) {
            const message = e instanceof Error ? e.message : String(e);
            console.error("[api] /api/inspiration provider error", {
              provider: options.provider,
              model: options.model,
              error: message,
            });

            const isConfigError =
              message.startsWith("Missing ") ||
              message.startsWith("Model not allowed") ||
              message === "Missing model.";

            if (isConfigError) {
              return sendJson(400, { error: message });
            }

            return sendJson(502, {
              error: "Inspiration provider request failed.",
            });
          }

          const elapsedMs = Date.now() - startedAt;
          console.info("[api] /api/inspiration ok", {
            elapsedMs,
            provider: options.provider,
            model: options.model,
          });

          return sendJson(200, { traits, verse });
        } catch (error) {
          console.error("[api] /api/inspiration error", error);
          return sendJson(500, { error: "Internal Server Error" });
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const envDir = path.resolve(import.meta.dirname);
  const env = loadEnv(mode, envDir, "");
  Object.assign(process.env, env);

  const plugins = [
    react(),
    tailwindcss(),
    jsxLocPlugin(),
    inspirationApiPlugin(env, mode),
  ];

  return {
    plugins,
    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "src"),
        "@shared": path.resolve(import.meta.dirname, "src/shared"),
        "@features": path.resolve(import.meta.dirname, "src/features"),
        "@assets": path.resolve(import.meta.dirname, "attached_assets"),
      },
    },
    envDir,
    root: path.resolve(import.meta.dirname),
    build: {
      outDir: path.resolve(import.meta.dirname, "dist"),
      emptyOutDir: true,
    },
    server: {
      port: 3000,
      strictPort: false, // Find next available port if 3000 is busy
      host: true,
      allowedHosts: ["localhost", "127.0.0.1"],
      fs: {
        strict: true,
        deny: ["**/.*"],
      },
    },
  };
});
