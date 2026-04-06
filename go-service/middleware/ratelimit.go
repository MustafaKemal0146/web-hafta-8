package middleware

import (
	"net"
	"net/http"
	"strconv"
	"sync"
	"time"
)

type bucket struct {
	tokens     int
	lastRefill time.Time
}

func RateLimitMiddleware(maxPerMinute int) func(http.Handler) http.Handler {
	var mu sync.Mutex
	store := map[string]*bucket{}

	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			ip, _, _ := net.SplitHostPort(r.RemoteAddr)
			if ip == "" {
				ip = r.RemoteAddr
			}

			mu.Lock()
			b, ok := store[ip]
			if !ok {
				b = &bucket{tokens: maxPerMinute, lastRefill: time.Now()}
				store[ip] = b
			}
			now := time.Now()
			elapsed := now.Sub(b.lastRefill)
			refill := int(elapsed.Seconds() * float64(maxPerMinute) / 60.0)
			if refill > 0 {
				b.tokens += refill
				if b.tokens > maxPerMinute {
					b.tokens = maxPerMinute
				}
				b.lastRefill = now
			}

			if b.tokens <= 0 {
				mu.Unlock()
				w.Header().Set("Retry-After", strconv.Itoa(60))
				WriteProblem(w, http.StatusTooManyRequests, "Rate limit exceeded", r.URL.Path)
				return
			}
			b.tokens--
			mu.Unlock()

			next.ServeHTTP(w, r)
		})
	}
}
