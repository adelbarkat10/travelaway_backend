# Architecture

TravelAway Backend is organized as a layered Express application.

## Request lifecycle

1. A route maps an HTTP method and path to middleware and a controller.
2. Middleware handles cross-cutting concerns such as authentication, request validation, and file uploads.
3. A controller translates the HTTP request into a service call and formats the HTTP response.
4. A service applies application rules and coordinates persistence or external integrations.
5. Sequelize models map application data to PostgreSQL tables.

## Layer responsibilities

| Layer | Responsibility |
| --- | --- |
| Routes | Define the public API surface and middleware order |
| Controllers | Handle HTTP input and output |
| Services | Implement business rules and data workflows |
| Models | Define persisted entities and associations |
| Middleware | Authentication, validation, uploads, and error handling |
| Validators | Define request validation rules |
| Config | Configure database and external services |
| Utils | Shared response, error, date, and integration helpers |
| Migrations | Apply incremental database changes |

## Design boundaries

- Keep HTTP-specific behavior in controllers and middleware.
- Keep business rules in services.
- Keep database structure and associations in models.
- Use migrations for changes to existing database schemas.
- Avoid changing response shapes or route behavior as part of internal refactoring.
