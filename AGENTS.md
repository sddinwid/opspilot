# AGENTS.md

## Project guidance
Work like a senior engineer shipping a clean MVP foundation.

Prefer end-to-end working code over placeholders.

Do not invent extra architecture.

Always prefer completing backend + frontend integration for a feature before moving to the next feature.

When uncertain, choose the simplest production-reasonable option.

Always update README instructions to match the implementation.

At the end, report exactly:
- what works
- what is incomplete
- how to run it

## Stack requirements
- Backend: Kotlin + Spring Boot
- Frontend: TypeScript + React
- Database: PostgreSQL
- Auth: JWT
- Dev environment: Docker Compose

## Architecture constraints
- Monorepo with /backend and /frontend
- REST API only
- No GraphQL
- No microservices
- No Redis
- No Kubernetes
- No MongoDB
- Keep implementation pragmatic and coherent

## Coding preferences
- Prefer clean, minimal abstractions
- Avoid TODO-heavy scaffolding
- Keep naming consistent
- Use DTOs for API boundaries
- Add validation
- Keep README accurate