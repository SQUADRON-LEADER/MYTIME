// shortcut: counters live in this process, so they reset on restart; use a shared store if there is ever more than one server.
export function limiter(max, windowMs) {
    const hits = new Map() // key -> { count, reset }
    const current = (key) => {
        const entry = hits.get(key)
        if (entry && entry.reset > Date.now()) return entry
        hits.delete(key)
    }
    return {
        blocked: (key) => (current(key)?.count ?? 0) >= max,
        add: (key) => {
            const entry = current(key)
            if (entry) return void entry.count++
            if (hits.size > 10000) for (const k of hits.keys()) current(k)
            hits.set(key, { count: 1, reset: Date.now() + windowMs })
        },
        clear: (key) => hits.delete(key),
    }
}

export function securityHeaders(req, res, next) {
    res.set({
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "Referrer-Policy": "no-referrer",
        "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
        "Cache-Control": "no-store",
    })
    next()
}
