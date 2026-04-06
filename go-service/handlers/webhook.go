package handlers

import (
	"bytes"
	"crypto/hmac"
	"crypto/sha256"
	"database/sql"
	"encoding/hex"
	"encoding/json"
	"io"
	"log"
	"net/http"
	"strings"

	"campus-connect-go/middleware"
	"campus-connect-go/models"
)

func WebhookEventsHandler(db *sql.DB, secret string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		body, err := io.ReadAll(r.Body)
		if err != nil {
			middleware.WriteProblem(w, http.StatusBadRequest, "Invalid body", r.URL.Path)
			return
		}
		if !validSignature(body, secret, r.Header.Get("X-Webhook-Signature")) {
			middleware.WriteProblem(w, http.StatusUnauthorized, "Invalid webhook signature", r.URL.Path)
			return
		}

		var payload models.WebhookPayload
		if err := json.NewDecoder(bytes.NewReader(body)).Decode(&payload); err != nil {
			middleware.WriteProblem(w, http.StatusUnprocessableEntity, "Invalid payload", r.URL.Path)
			return
		}

		_, err = db.Exec(
			`INSERT INTO notifications (event_type, payload) VALUES ($1, $2::jsonb)`,
			payload.Event,
			string(body),
		)
		if err != nil {
			middleware.WriteProblem(w, http.StatusInternalServerError, "Failed to save notification", r.URL.Path)
			return
		}

		log.Printf("Webhook received: %s", string(body))
		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(map[string]any{"ok": true})
	}
}

func validSignature(body []byte, secret string, header string) bool {
	if !strings.HasPrefix(header, "sha256=") {
		return false
	}
	sig := strings.TrimPrefix(header, "sha256=")
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write(body)
	expected := hex.EncodeToString(mac.Sum(nil))
	return hmac.Equal([]byte(expected), []byte(sig))
}
