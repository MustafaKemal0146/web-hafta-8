package models

type WebhookPayload struct {
	Event string `json:"event"`
	Data  struct {
		ID    int    `json:"id"`
		Title string `json:"title"`
		Date  string `json:"date"`
	} `json:"data"`
}

type Notification struct {
	ID        int    `json:"id"`
	EventType string `json:"eventType"`
	Payload   string `json:"payload"`
	CreatedAt string `json:"createdAt"`
}

type ProblemDetails struct {
	Type     string `json:"type"`
	Title    string `json:"title"`
	Status   int    `json:"status"`
	Detail   string `json:"detail"`
	Instance string `json:"instance"`
}
