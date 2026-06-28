export function extractUploadPath(url: string): string | null {
    const match = url.match(/\/uploads\/[^?#\s]+/i)
    return match ? match[0] : null
}

export function isLocalOrPrivateAssetHost(host: string): boolean {
    const h = host.split(":")[0].toLowerCase()
    if (h === "localhost" || h === "127.0.0.1" || h === "10.0.2.2") return true
    if (h.startsWith("192.168.") || h.startsWith("10.")) return true
    return false
}

/** Map stored image URLs to the current public API host (fixes LAN http:// URLs in production). */
export function normalizeAssetUrl(
    rawUrl: string | undefined | null,
    publicBaseUrl: string
): string {
    if (!rawUrl) return ""

    const base = publicBaseUrl.replace(/\/$/, "")

    if (rawUrl.startsWith("/uploads/")) {
        return `${base}${rawUrl}`
    }

    const path = extractUploadPath(rawUrl)
    if (!path) return rawUrl

    try {
        const absolute = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`
        const host = new URL(absolute).hostname
        const apiHost = new URL(base.startsWith("http") ? base : `https://${base}`).hostname
        if (isLocalOrPrivateAssetHost(host) || host !== apiHost) {
            return `${base}${path}`
        }
    } catch {
        return `${base}${path}`
    }

    return rawUrl
}

/** Persist only /uploads/... in MongoDB so any client can resolve against its API host. */
export function toStoredAssetPath(url: string | undefined | null): string {
    if (!url) return ""
    const path = extractUploadPath(url)
    return path || url
}
