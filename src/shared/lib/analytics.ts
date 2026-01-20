export function injectAnalytics(): void {
    const endpoint = import.meta.env.VITE_ANALYTICS_ENDPOINT as string | undefined;
    const websiteId = import.meta.env.VITE_ANALYTICS_WEBSITE_ID as string | undefined;

    if (!endpoint || !websiteId) {
        return;
    }

    const normalizedEndpoint = endpoint.replace(/\/+$/, "");
    const src = `${normalizedEndpoint}/umami`;

    // Avoid duplicate injection (HMR / double-mount scenarios).
    const existing = document.querySelector(`script[src="${src}"][data-website-id="${websiteId}"]`);
    if (existing) {
        return;
    }

    const script = document.createElement("script");
    script.defer = true;
    script.src = src;
    script.dataset.websiteId = websiteId;
    document.head.appendChild(script);
}

