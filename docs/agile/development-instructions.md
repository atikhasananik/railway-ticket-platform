# Development Instructions — Railway Ticket Booking System

Project-wide development instructions loaded into every OpenCode agent working in this repository.

## Architecture Rules

1. Frontend and backend must remain separate applications.
2. Frontend uses Next.js, React, and TypeScript.
3. Backend uses Express.js, Node.js, and TypeScript.
4. Use MongoDB Atlas with the native MongoDB Node.js Driver.
5. Never use Mongoose or another ODM.
6. Use Better Auth for authentication and user management.
7. Use SSLCommerz exclusively for payment integration.
8. Use Zod for server-side input validation.

## Development Rules

1. Approved documentation is the single source of truth.
2. Never implement unapproved features.
3. Keep code modular, readable, and maintainable.
4. Avoid unnecessary abstractions and overengineering.
5. Never trust frontend-provided prices, roles, payment status, or booking status.
6. Validate all sensitive operations on the backend.
7. Protect every restricted API with proper authentication and authorization.
8. Prevent duplicate seat reservations and concurrent booking conflicts.
9. Verify SSLCommerz payments server-side before confirming bookings.
10. Handle duplicate payment notifications idempotently.
11. Add tests for critical business logic.
12. Never modify unrelated files.

## Before Every Implementation Task

- Identify its Epic, User Story, Acceptance Criteria, and Task ID.
- Check dependencies and existing implementation.
- Explain the proposed approach.
- Implement only the approved scope.
- Run relevant tests, type checks, and lint checks.
- Update task status and documentation.
- Report completed work and remaining issues.

## Instruction Sources

- This file (`docs/agile/development-instructions.md`) is the project-wide development-instruction source, loaded for all OpenCode agents via OpenCode configuration (`instructions`).
- `AGENTS.md` remains the repository convention and instruction source for repository shape, source of truth, domain invariants, and editing rules.
- The design baseline lives in the `docs/` category folders (requirements, architecture, database, api); delivery and planning documents derive from it.
