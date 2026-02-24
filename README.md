# Email Sequence Automation System

Production-ready Node.js email sequence automation backend for coaching businesses.

## Stack
- Node.js + Express.js
- MongoDB + Mongoose
- Nodemailer
- node-cron
- dotenv

## Features
- Lead capture API (`POST /api/leads`) with Day 0 email trigger
- Multi-day sequence support via `EmailTemplate` model (0, 1, 3, 5, 7...)
- Daily cron automation to advance leads through sequence
- Personalized templates with `{{name}}` placeholders
- Unsubscribe support
- Purchase stop logic (halts sequence)
- Basic admin lead listing endpoint
- Clean architecture for SaaS scaling

## Folder Structure

```bash
.
├── config/
│   └── database.js
├── models/
│   ├── EmailTemplate.js
│   └── Lead.js
├── routes/
│   ├── adminRoutes.js
│   └── leadRoutes.js
├── scripts/
│   └── seedTemplates.js
├── services/
│   └── sequenceService.js
├── utils/
│   ├── emailSender.js
│   └── templateParser.js
├── .env.example
├── package.json
└── server.js
```

## Setup

1. Install dependencies
   ```bash
   npm install
   ```
2. Copy environment file
   ```bash
   cp .env.example .env
   ```
3. Update `.env` with MongoDB and SMTP credentials.
4. Seed templates
   ```bash
   npm run seed:templates
   ```
5. Start server
   ```bash
   npm run dev
   ```

## API Endpoints

### Health
- `GET /health`

### Lead Capture
- `POST /api/leads`
```json
{
  "name": "Jane Coach",
  "email": "jane@example.com"
}
```

### Unsubscribe
- `POST /api/leads/:id/unsubscribe`

### Stop sequence on purchase
- `POST /api/leads/:id/purchase`

### Admin
- `GET /api/admin/leads`

## Cron Behavior
- Runs daily using `SEQUENCE_CRON` (default: `0 9 * * *`)
- Finds active leads (`completed=false`, not unsubscribed, not purchased)
- Checks day gap from `lastEmailSent`
- Sends next sequence email when due
- Marks sequence completed on final day

## Personalization
Any `{{name}}` token in `subject` or `content` is dynamically replaced with lead name.

## Notes for Production
- Use secure SMTP provider with rotated credentials.
- Add auth/role checks for admin routes.
- Move job processing to worker instances for high scale.
- Add rate-limiting and request validation middleware.
