package middleware

import (
	"encoding/json"
	"net/http"
	"strconv"

	"campus-connect-go/models"
)

func WriteProblem(w http.ResponseWriter, status int, detail string, instance string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(models.ProblemDetails{
		Type:     "https://httpstatuses.com/" + strconv.Itoa(status),
		Title:    http.StatusText(status),
		Status:   status,
		Detail:   detail,
		Instance: instance,
	})
}
