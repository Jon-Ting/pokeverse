import {
    generateInspiration,
    resolveProviderOptionsFromEnv,
    validateProviderModel,
} from "../server/inspiration/registry.js";
import type { InspirationPokemon } from "../server/inspiration/types.js";

function sendJson(res: any, statusCode: number, payload: unknown) {
    res.statusCode = statusCode;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify(payload));
}

async function readJsonBody(req: any): Promise<any> {
    const chunks: Buffer[] = [];
    for await (const chunk of req) {
        chunks.push(Buffer.from(chunk));
    }
    const raw = Buffer.concat(chunks).toString("utf8");
    if (!raw) {
        return {};
    }
    return JSON.parse(raw);
}

function coerceRequestBody(body: unknown): any {
    if (!body) {
        return {};
    }
    if (typeof body === "string") {
        if (!body.trim()) {
            return {};
        }
        return JSON.parse(body);
    }
    if (typeof body === "object") {
        return body;
    }
    return {};
}

async function getJsonBody(req: any): Promise<any> {
    // Vercel's Node runtime often provides a parsed `req.body` already.
    // If we try to read the stream after that, it may be empty.
    if (typeof req?.body !== "undefined") {
        return coerceRequestBody(req.body);
    }
    return await readJsonBody(req);
}

function isProduction(): boolean {
    if (typeof process.env.VERCEL_ENV === "string") {
        return process.env.VERCEL_ENV.trim() === "production";
    }
    return process.env.NODE_ENV === "production";
}

function resolveOverridePolicy(req: any): {
    allowOverrides: boolean;
    overrideTokenRequired: boolean;
    overrideAuthorized: boolean;
} {
    const allowOverridesEnv =
        typeof process.env.ALLOW_LLM_OVERRIDES === "string" &&
        process.env.ALLOW_LLM_OVERRIDES.trim() === "true";
    const allowOverrides = !isProduction() && allowOverridesEnv;

    const overrideToken =
        typeof process.env.LLM_OVERRIDE_TOKEN === "string"
            ? process.env.LLM_OVERRIDE_TOKEN.trim()
            : "";
    const overrideTokenRequired = Boolean(overrideToken);
    const overrideTokenHeader =
        typeof req?.headers?.["x-llm-override-token"] === "string"
            ? req.headers["x-llm-override-token"].trim()
            : "";
    const overrideAuthorized = !overrideToken || overrideTokenHeader === overrideToken;

    return { allowOverrides, overrideTokenRequired, overrideAuthorized };
}

export default async function handler(req: any, res: any) {
    const startedAt = Date.now();

    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        return sendJson(res, 405, { error: "Method Not Allowed" });
    }

    const optionsFromEnv = resolveProviderOptionsFromEnv(process.env);
    const { allowOverrides, overrideTokenRequired, overrideAuthorized } =
        resolveOverridePolicy(req);

    try {
        const body = await getJsonBody(req);

        const pokemon = body?.pokemon ?? {};
        const name = typeof pokemon?.name === "string" ? pokemon.name.trim() : "";
        const description =
            typeof pokemon?.description === "string" ? pokemon.description.trim() : "";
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
            return sendJson(res, 400, { error: "Invalid pokemon payload." });
        }

        const providerRaw = typeof body?.provider === "string" ? body.provider.trim() : "";
        const modelRaw = typeof body?.model === "string" ? body.model.trim() : "";
        const wantsOverride = Boolean(providerRaw || modelRaw);

        const canOverride = wantsOverride && allowOverrides && overrideAuthorized;

        if (wantsOverride && !canOverride) {
            console.info("[api] /api/inspiration override ignored", {
                reason: !allowOverrides
                    ? "overrides-disabled"
                    : overrideTokenRequired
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
            return sendJson(res, 400, { error: invalid });
        }

        const pokemonInput: InspirationPokemon = {
            name,
            types,
            description,
            abilities,
        };

        try {
            const result = await generateInspiration({
                pokemon: pokemonInput,
                options,
                env: process.env,
            });

            const elapsedMs = Date.now() - startedAt;
            console.info("[api] /api/inspiration ok", {
                elapsedMs,
                provider: options.provider,
                model: options.model,
            });

            return sendJson(res, 200, { traits: result.traits, verse: result.verse });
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
                return sendJson(res, 400, { error: message });
            }

            return sendJson(res, 502, {
                error: "Inspiration provider request failed.",
            });
        }
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        if (message.toLowerCase().includes("json")) {
            return sendJson(res, 400, { error: "Invalid JSON body." });
        }
        console.error("[api] /api/inspiration error", error);
        return sendJson(res, 500, { error: "Internal Server Error" });
    }
}

