import { resolveProviderOptionsFromEnv } from "../../server/inspiration/registry.js";

function sendJson(res: any, statusCode: number, payload: unknown) {
    res.statusCode = statusCode;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify(payload));
}

function isProduction(): boolean {
    if (typeof process.env.VERCEL_ENV === "string") {
        return process.env.VERCEL_ENV.trim() === "production";
    }
    return process.env.NODE_ENV === "production";
}

function resolveAllowOverrides(): { allowOverrides: boolean; overrideTokenRequired: boolean } {
    const allowOverridesEnv =
        typeof process.env.ALLOW_LLM_OVERRIDES === "string" &&
        process.env.ALLOW_LLM_OVERRIDES.trim() === "true";
    const allowOverrides = !isProduction() && allowOverridesEnv;

    const overrideToken =
        typeof process.env.LLM_OVERRIDE_TOKEN === "string"
            ? process.env.LLM_OVERRIDE_TOKEN.trim()
            : "";
    return { allowOverrides, overrideTokenRequired: Boolean(overrideToken) };
}

export default function handler(req: any, res: any) {
    if (req.method !== "GET") {
        res.setHeader("Allow", "GET");
        return sendJson(res, 405, { error: "Method Not Allowed" });
    }

    const optionsFromEnv = resolveProviderOptionsFromEnv(process.env);
    const policy = resolveAllowOverrides();

    return sendJson(res, 200, {
        ...optionsFromEnv,
        ...policy,
    });
}

