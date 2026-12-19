<div align="center">

# TravelAway Backend

**A REST API for hotel discovery, travel services, bookings, and tour program management.**

Built with Node.js, Express, PostgreSQL, and Sequelize.

</div>

---

## Overview

TravelAway Backend powers the TravelAway travel platform. It exposes a versioned REST API for browsing destinations and hotels, managing room types and pricing, handling booking requests, and maintaining travel activities and tour programs.

The API also provides an authenticated administration layer for managing platform content and operational data.

## Features

### Platform API

- Browse destinations and hotel details.
- Manage hotels, images, amenities, room types, and room pricing.
- Create booking requests and generate WhatsApp contact links.
- Browse and manage travel activities and activity bookings.
- Manage tour programs and travel packages.
- Read and update platform settings.
- Collect and manage customer travel leads.

### Administration

- JWT-based administrator authentication.
- Protected management endpoints.
- Password change support.
- Excel export and import for room pricing.
- Centralized request validation and error responses.

### Infrastructure

- PostgreSQL database with Sequelize models and associations.
- Versioned database migrations.
- Cloudinary integration for media uploads.
- File upload validation and size limits.
- CORS configuration for approved frontend origins.
- Health and readiness endpoints for deployment checks.

## Technology Stack

| Area | Technology |
| --- | --- |
| Runtime | Node.js |
| API | Express.js |
| Database | PostgreSQL |
| ORM | prisma |
| Authentication | JSON Web Token (JWT) |
| Password hashing | bcryptjs |
| Validation | express-validator |
| File uploads | Multer |
| Media storage | Cloudinary |
| Spreadsheet processing | SheetJS |
| Development | Nodemon |

## Architecture

The project uses a layered MVC-style structure. Routes define the HTTP interface, controllers handle request and response concerns, services contain business logic, and Sequelize models represent persisted data.

```text
Client
  |
  v
Routes
  |
  v
Controllers
  |
  v
Services
  |
  v
Models
  |
  v
PostgreSQL

Shared components:
  Middleware | Validators | Config | Utilities
```

### Project Structure

```text
travelaway-backend/
├── scripts/
│   ├── checkSyntax.js
│   ├── migrate.js
│   └── migrateImages.js
├── src/
│   ├── config/          # Database and external service configuration
│   ├── controllers/     # HTTP request handlers
│   ├── middleware/      # Authentication, uploads, validation, errors
│   ├── migrations/      # Incremental database schema changes
│   ├── models/          # Sequelize models and associations
│   ├── routes/          # API route definitions
│   ├── seeders/         # Development seed data
│   ├── services/        # Application and business logic
│   ├── utils/           # Shared helpers and response utilities
│   └── validators/      # Request validation rules
├── uploads/
│   ├── program-documents/  # Source brochures used by seeded tour programs
│   └── program-pages/      # Brochure page images
├── .env.example
├── .gitignore
├── package.json
└── server.js
```

## Getting Started

### Requirements

- Node.js 20 or later
- PostgreSQL 14 or later
- npm

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/travelaway-backend.git
cd travelaway-backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a local environment file:

```bash
cp .env.example .env
```

On Windows Command Prompt:

```bat
copy .env.example .env
```

Update `.env` with your local PostgreSQL and service credentials.

| Variable | Description |
| --- | --- |
| `DB_HOST` | PostgreSQL host |
| `DB_PORT` | PostgreSQL port |
| `DB_NAME` | Database name |
| `DB_USER` | Database username |
| `DB_PASSWORD` | Database password |
| `DB_SSL` | Optional SSL override (`true` or `false`) |
| `DB_POOL_MAX` | Optional maximum database pool size |
| `PORT` | API port (defaults to `3000`) |
| `NODE_ENV` | Runtime environment |
| `JWT_SECRET` | Secret used to sign JWTs |
| `JWT_EXPIRES_IN` | JWT lifetime (for example, `7d`) |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `DEFAULT_WHATSAPP_NUMBER` | Fallback WhatsApp contact number |
| `CORS_ORIGINS` | Optional comma-separated list of allowed origins |

Seed-specific variables are only needed when creating development data:

- `SEED_ADMIN_NAME`
- `SEED_ADMIN_EMAIL`
- `SEED_ADMIN_PASSWORD`
- `ALLOW_DESTRUCTIVE_SEED`

Use a strong, unique JWT secret and keep `.env` out of version control.

### 4. Create the database

Create the PostgreSQL database configured by `DB_NAME`. The application connects using the credentials in `.env`.

### 5. Run the API

Development:

```bash
npm run dev
```

Production:

```bash
npm start
```

The API is available at:

```text
http://localhost:3000
```

Health checks:

- `GET /health` — process health.
- `GET /ready` — database readiness.

## API Overview

All application routes are prefixed with `/api/v1`.

| Resource | Base path | Purpose |
| --- | --- | --- |
| Authentication | `/auth` | Administrator login, session validation, password changes |
| Destinations | `/destinations` | Destination browsing and management |
| Hotels | `/hotels` | Hotel details and management |
| Room types | `/room-types` | Room categories and pricing |
| Bookings | `/bookings` | Customer booking requests and status management |
| Activities | `/activities` | Activities, availability, pricing, and bookings |
| Tour programs | `/tour-programs` | Travel program content and media |
| Packages | `/packages` | Hotel packages |
| Leads | `/leads` | Customer travel enquiries |
| Prices | `/prices` | Excel price export and import |
| Settings | `/settings` | Public settings and administrative updates |

Protected endpoints require a bearer token:

```http
Authorization: Bearer <access_token>
```

For endpoint-level details, inspect the route files in `src/routes/`.

## Database Migrations

Apply pending migrations with:

```bash
npm run migrate
```

The application also applies pending migrations during startup. Migration files are tracked in `schema_migrations` and are executed once.

The application uses `sequelize.sync()` to create missing tables. It does not use `alter: true` to rewrite existing table definitions. Back up the database before applying schema changes in a deployed environment.

## Development Seed Data

The seed script drops and recreates database tables. It is intended only for a disposable development database.

To run it, configure the seed variables in `.env` and explicitly enable the destructive operation:

```env
ALLOW_DESTRUCTIVE_SEED=true
SEED_ADMIN_NAME=TravelAway Admin
SEED_ADMIN_EMAIL=admin@example.com
SEED_ADMIN_PASSWORD=use-a-unique-password-at-least-12-characters
```

Then run:

```bash
npm run seed
```

**Never enable destructive seeding against production or a database containing data you need to keep.**

## Quality Checks

Run the built-in JavaScript syntax check:

```bash
npm run check
```

## Deployment Notes

Before deploying:

1. Configure production environment variables in the hosting provider.
2. Use a managed PostgreSQL database and enable SSL when required by the provider.
3. Configure `CORS_ORIGINS` with the exact frontend origins.
4. Configure Cloudinary credentials for media uploads.
5. Back up the database before applying migrations.
6. Confirm `/health` and `/ready` after deployment.

Runtime uploads are not committed to the repository. The brochure source files referenced by the tour-program seed migration are retained under `uploads/program-documents/` and `uploads/program-pages/`.

## Security

- Never commit `.env`, credentials, access tokens, or private keys.
- Use a unique production `JWT_SECRET`.
- Keep destructive seed operations disabled outside disposable development databases.
- Restrict CORS to trusted frontend origins.
- Review uploaded files and access permissions before production deployment.
- Store production media in the configured external media provider.

## Contributing

1. Create a feature branch.
2. Keep changes focused and preserve existing API contracts unless a change is explicitly planned.
3. Run `npm run check` before opening a pull request.
4. Describe the behavior change and any migration impact in the pull request.

## License

No license has been specified yet. All rights remain with the project owner unless a license is added to this repository.
