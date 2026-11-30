# Agile Planning Workspace — Railway Ticket Booking System

**Document status:** Draft for review — version 0.1
**Date:** 2026-11-30
**Author:** Senior Product Manager / Agile Project Manager
**Inputs:** `docs/requirements/`, `docs/architecture/`, `docs/database/`, `docs/api/`, `docs/agile/`

---

## 1. Purpose

This workspace establishes the Agile project management layer for the Railway Ticket Booking System. It organises delivery through the standard hierarchy:

**Project → Epic → Feature → User Story → Task → Subtask**

The workspace sits on top of the approved planning baseline and must remain consistent with the approved requirements, architecture, database design, API specification, security/payment plan, testing strategy, implementation roadmap, product backlog, and decision records.

## 2. Hierarchy

| Level | Identifier pattern | Example | Count |
|---|---|---|---|
| Project | PRJ-### | PRJ-001 | 1 |
| Epic | EVT-### | EVT-001 | 3 |
| Feature | FEAT-### | FEAT-101 | 13 |
| User Story | US-#-## | US-P-01 | 54 |
| Task | TASK-#-## | TASK-US-P-11 | 16 |
| Subtask | TASK-#-##-## | TASK-US-P-11-1 | 9 |

## 3. Source of truth order

1. Requirements baseline: `docs/requirements/`
2. Architecture: `docs/architecture/`
3. Database design: `docs/database/`
4. API specification: `docs/api/`
5. Planning and delivery: this workspace and related docs under `docs/agile/`
6. Decisions: `docs/agile/decisions/`

## 4. Documents in this workspace

| Document | Purpose |
|---|---|
| `README.md` | This workspace overview and hierarchy |
| `epics.md` | Epics and their scope |
| `user-stories.md` | User stories with testable acceptance criteria |
| `product-backlog.md` | Product backlog registry, missing work, duplicates, traceability |
| `task-breakdown.md` | Task and subtask breakdown |
| `decision-log.md` | Architecture, project, open, and policy decisions |

## 5. Standards applied

1. Unique IDs for every Epic, Feature, Story, Task, and Subtask.
2. User stories use: *As a [user], I want [goal], so that [benefit].*
3. Every user story has testable Given/When/Then acceptance criteria.
4. Every task references its parent story.
5. Tasks include priority, status, dependencies, and estimates.
6. Tasks are identified separately as frontend, backend, database, integration, and testing work.
7. Assumptions, risks, exclusions, and unresolved decisions are tracked.
8. Traceability runs from requirements → tasks → tests.

## 6. Status

Draft for review — version 0.1. Awaiting product owner / engineering review and approval before use for sprint planning.
