package middleware

import "net/http"

func APIKeyMiddleware(expected string) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			if r.Header.Get("X-API-Key") != expected {
				WriteProblem(w, http.StatusUnauthorized, "Invalid API key", r.URL.Path)
				return
			}
			next.ServeHTTP(w, r)
		})
	}
}
