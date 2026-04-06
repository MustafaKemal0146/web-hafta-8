# CampusConnect
**Öğrenci:** Ad Soyad
**Okul No:** 2021XXX

Üniversite öğrenci toplulukları için polyglot backend platformu. NestJS servisi kullanıcı/etkinlik yönetimi + GraphQL + JWT sağlar; Go servisi webhook, bildirim ve analitik uçlarını API Key + rate limit ile sunar.

## Teknolojiler
- NestJS 11, TypeScript (strict), Prisma, GraphQL, JWT, Swagger
- Go 1.21, net/http, database/sql, PostgreSQL driver
- PostgreSQL 15, Docker Compose

## Mimari
```mermaid
flowchart LR
  client[Client]
  nest[NestJS:3000]
  go[Go:8080]
  db[(PostgreSQL:5432)]
  client --> nest
  client --> go
  nest -->|"Webhook event.created"| go
  nest --> db
  go --> db
```

## Kurulum (Docker - Önerilen)
```bash
docker-compose up -d --build
sleep 30
curl http://localhost:3000/api/v1/users
```

Not: Eğer `8080` portu doluysa Go servisini farklı host portundan açmak için:
```bash
GO_PORT=8081 docker compose up -d --build
```

## Kurulum (Lokal)
### NestJS Service
```bash
cd nestjs-service
npm install
cp .env.example .env
npx prisma generate
npx prisma migrate dev --name init
npm run start:dev
```

### Go Service
```bash
cd go-service
cp .env.example .env
go run main.go
```

## Environment Variables
### nestjs-service/.env.example
- `PORT`: Servis portu (`3000`)
- `DATABASE_URL`: PostgreSQL bağlantı adresi
- `JWT_SECRET`: JWT imzalama sırrı
- `JWT_EXPIRES_IN`: Token ömrü (`1h`)
- `GO_WEBHOOK_URL`: Go webhook endpoint’i
- `WEBHOOK_SECRET`: Webhook HMAC secret

### go-service/.env.example
- `PORT`: Servis portu (`8080`)
- `DATABASE_URL`: PostgreSQL bağlantı adresi
- `API_KEY`: `X-API-Key` doğrulama anahtarı
- `WEBHOOK_SECRET`: NestJS ile ortak webhook doğrulama secret’ı

## API Endpoints
### NestJS REST
| Method | Path | Açıklama |
|---|---|---|
| POST | `/api/v1/auth/register` | JWT kayıt |
| POST | `/api/v1/auth/login` | JWT login |
| POST | `/api/v1/users` | Kullanıcı oluştur |
| GET | `/api/v1/users` | Kullanıcı listele |
| GET | `/api/v1/users/:id` | Kullanıcı getir |
| PATCH | `/api/v1/users/:id` | Kullanıcı güncelle |
| DELETE | `/api/v1/users/:id` | Kullanıcı sil |
| POST | `/api/v1/events` | Event oluştur (JWT) |
| GET | `/api/v1/events` | Event listele (page/filter/sort) |
| GET | `/api/v1/events/:id` | Event getir |
| PATCH | `/api/v1/events/:id` | Event güncelle |
| DELETE | `/api/v1/events/:id` | Event sil (JWT) |

Swagger: `http://localhost:3000/api-docs`

### GraphQL
- Endpoint: `POST /graphql`
- Queries:
  - `events`
  - `event(id: ID!)`
  - `myEvents` (JWT)
- Mutations:
  - `joinEvent(eventId: ID!)` (JWT)
  - `leaveEvent(eventId: ID!)` (JWT)
- Nested Resolver:
  - `Event.participants`
  - `User.joinedEvents`

### Go REST
| Method | Path | Açıklama |
|---|---|---|
| POST | `/api/v1/webhooks/events` | NestJS event webhook receiver (HMAC) |
| GET | `/api/v1/notifications` | Son webhook bildirimleri (API key + rate limit) |
| GET | `/api/v1/analytics/popular` | Top 5 popüler event |
| GET | `/api/v1/analytics/categories` | Kategori bazlı event sayısı |
| GET | `/api/v1/analytics/weekly` | Son 7 günlük katılım |

## Error Format (RFC 7807)
Her iki serviste hatalar şu formatta döner:
```json
{
  "type": "https://httpstatuses.com/409",
  "title": "Conflict",
  "status": 409,
  "detail": "Email already in use",
  "instance": "/api/v1/users"
}
```

## N+1 Önleme Notu
GraphQL nested alanları için DataLoader kullanılır:
- `participantsByEventLoader`
- `joinedEventsByUserLoader`

Prisma query logları aktif (`PrismaService log: query/info/warn/error`), nested sorgularda batch erişim doğrulanabilir.

## Örnek curl
```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Ali","email":"ali@mail.com","password":"123456"}'
```

```bash
curl -X GET http://localhost:8080/api/v1/analytics/popular \
  -H "X-API-Key: test-api-key-change-me"
```

## requests.http
Tüm zorunlu görevler için örnekler root `requests.http` dosyasında yer alır.
