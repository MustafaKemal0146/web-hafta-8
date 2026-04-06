package handlers

import (
	"database/sql"
	"encoding/json"
	"net/http"

	"campus-connect-go/middleware"
)

func PopularEventsHandler(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		rows, err := db.Query(`
			SELECT e.id, e.title, COUNT(ep.id) as participant_count
			FROM "Event" e
			LEFT JOIN "EventParticipant" ep ON ep."eventId" = e.id
			GROUP BY e.id, e.title
			ORDER BY participant_count DESC
			LIMIT 5`)
		if err != nil {
			middleware.WriteProblem(w, http.StatusInternalServerError, "Failed to build analytics", r.URL.Path)
			return
		}
		defer rows.Close()

		type item struct {
			ID               int    `json:"id"`
			Title            string `json:"title"`
			ParticipantCount int    `json:"participantCount"`
		}
		out := []item{}
		for rows.Next() {
			var i item
			if err := rows.Scan(&i.ID, &i.Title, &i.ParticipantCount); err == nil {
				out = append(out, i)
			}
		}
		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(out)
	}
}

func CategoriesAnalyticsHandler(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		rows, err := db.Query(`
			SELECT category, COUNT(*) as count
			FROM "Event"
			GROUP BY category
			ORDER BY count DESC`)
		if err != nil {
			middleware.WriteProblem(w, http.StatusInternalServerError, "Failed to build analytics", r.URL.Path)
			return
		}
		defer rows.Close()
		type item struct {
			Category string `json:"category"`
			Count    int    `json:"count"`
		}
		out := []item{}
		for rows.Next() {
			var i item
			if err := rows.Scan(&i.Category, &i.Count); err == nil {
				out = append(out, i)
			}
		}
		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(out)
	}
}

func WeeklyAnalyticsHandler(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		rows, err := db.Query(`
			SELECT to_char(date_trunc('day', ep."createdAt"), 'YYYY-MM-DD') as day, COUNT(*) as count
			FROM "EventParticipant" ep
			WHERE ep."createdAt" >= NOW() - INTERVAL '7 days'
			GROUP BY day
			ORDER BY day ASC`)
		if err != nil {
			middleware.WriteProblem(w, http.StatusInternalServerError, "Failed to build analytics", r.URL.Path)
			return
		}
		defer rows.Close()
		type item struct {
			Day   string `json:"day"`
			Count int    `json:"count"`
		}
		out := []item{}
		for rows.Next() {
			var i item
			if err := rows.Scan(&i.Day, &i.Count); err == nil {
				out = append(out, i)
			}
		}
		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(out)
	}
}
