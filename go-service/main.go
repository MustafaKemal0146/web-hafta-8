package main

import (
	"log"
	"net/http"
	"os"

	"campus-connect-go/db"
	"campus-connect-go/handlers"
	"campus-connect-go/middleware"
)

func main() {
	databaseURL := getEnv("DATABASE_URL", "postgresql://campus:campus123@localhost:5432/campusconnect?sslmode=disable")
	apiKey := getEnv("API_KEY", "test-api-key-change-me")
	webhookSecret := getEnv("WEBHOOK_SECRET", "change-me")
	port := getEnv("PORT", "8080")

	conn, err := db.Connect(databaseURL)
	if err != nil {
		log.Fatalf("db connect: %v", err)
	}
	defer conn.Close()
	if err := db.Migrate(conn); err != nil {
		log.Fatalf("db migrate: %v", err)
	}

	mux := http.NewServeMux()
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/" {
			middleware.WriteProblem(w, http.StatusNotFound, "Route not found", r.URL.Path)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(`{"service":"go-service","status":"ok","notifications":"/api/v1/notifications","analytics":"/api/v1/analytics/popular"}`))
	})
	mux.HandleFunc("/api/v1/webhooks/events", handlers.WebhookEventsHandler(conn, webhookSecret))
	mux.Handle("/api/v1/notifications", chain(http.HandlerFunc(handlers.NotificationsHandler(conn)), middleware.APIKeyMiddleware(apiKey), middleware.RateLimitMiddleware(60)))
	mux.Handle("/api/v1/analytics/popular", chain(http.HandlerFunc(handlers.PopularEventsHandler(conn)), middleware.APIKeyMiddleware(apiKey), middleware.RateLimitMiddleware(60)))
	mux.Handle("/api/v1/analytics/categories", chain(http.HandlerFunc(handlers.CategoriesAnalyticsHandler(conn)), middleware.APIKeyMiddleware(apiKey), middleware.RateLimitMiddleware(60)))
	mux.Handle("/api/v1/analytics/weekly", chain(http.HandlerFunc(handlers.WeeklyAnalyticsHandler(conn)), middleware.APIKeyMiddleware(apiKey), middleware.RateLimitMiddleware(60)))

	log.Printf("go-service listening on :%s", port)
	if err := http.ListenAndServe(":"+port, recoverMiddleware(mux)); err != nil {
		log.Fatalf("server: %v", err)
	}
}

func chain(h http.Handler, m ...func(http.Handler) http.Handler) http.Handler {
	for i := len(m) - 1; i >= 0; i-- {
		h = m[i](h)
	}
	return h
}

func recoverMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		defer func() {
			if rec := recover(); rec != nil {
				middleware.WriteProblem(w, http.StatusInternalServerError, "Unexpected server error", r.URL.Path)
			}
		}()
		next.ServeHTTP(w, r)
	})
}

func getEnv(key, fallback string) string {
	value := os.Getenv(key)
	if value == "" {
		return fallback
	}
	return value
}
