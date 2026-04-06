package handlers

import (
	"database/sql"
	"encoding/json"
	"net/http"

	"campus-connect-go/middleware"
	"campus-connect-go/models"
)

func NotificationsHandler(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		rows, err := db.Query(`SELECT id, event_type, payload::text, created_at::text FROM notifications ORDER BY created_at DESC LIMIT 50`)
		if err != nil {
			middleware.WriteProblem(w, http.StatusInternalServerError, "Failed to list notifications", r.URL.Path)
			return
		}
		defer rows.Close()

		result := []models.Notification{}
		for rows.Next() {
			var n models.Notification
			if err := rows.Scan(&n.ID, &n.EventType, &n.Payload, &n.CreatedAt); err == nil {
				result = append(result, n)
			}
		}
		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(result)
	}
}
