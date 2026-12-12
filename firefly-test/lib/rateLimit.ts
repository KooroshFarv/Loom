// Simple per IP limit to stop strangers from burning API credits.
// It lives in memory, so each server instance keeps its own count. That is
// fine for a portfolio demo. Set hard spend limits in the OpenAI and
// Anthropic dashboards as the real safety net.

const WINDOW_MS = 60 * 60 * 1000 // 1 hour
const MAX_RUNS = Number(process.env.LOOM_RUNS_PER_HOUR || 5)

const hits = new Map<string, number[]>()

export function getClientIp(headers: Headers): string {
    return headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown'
}

export function checkRateLimit(key: string): { ok: boolean; retryAfterMin: number } {
    const now = Date.now()
    const recent = (hits.get(key) || []).filter(t => now - t < WINDOW_MS)

    if (recent.length >= MAX_RUNS) {
        const retryAfterMin = Math.ceil((WINDOW_MS - (now - recent[0])) / 60000)
        hits.set(key, recent)
        return { ok: false, retryAfterMin }
    }

    recent.push(now)
    hits.set(key, recent)
    return { ok: true, retryAfterMin: 0 }
}
