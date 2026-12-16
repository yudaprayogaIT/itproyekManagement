# IT Project Management System

## Project Structure

- `frontend/`: Next.js frontend application.
- `backend/`: Next.js REST API backend.
- `docs/phase-1/`: Product requirements and business rules.
- `docs/phase-2/`: Design and technical specification.
- `docs/phase-3/`: Implementation specification.
- `design/`: Stitch design files and design system.
- `contracts/`: Shared API contracts.
- `deployments/`: Deployment configurations.

## Source of Truth

- Phase 1 v1.1 is the source of truth for product requirements and business rules.
- Phase 2 is the source of truth for technical specifications.
- Approved DESIGN.md and Stitch screens are the source of truth for visual design.

Do not change existing business rules without explicit approval.

## Current Development Phase

The project is currently in the UI/UX design phase.

Use Google Stitch Skills and Stitch MCP for UI/UX design tasks.

Do not implement application features or backend business logic until explicitly instructed.

## Design Rules

- Use a professional enterprise application style.
- Support light mode and dark mode.
- Prioritize readability, usability, and consistent information hierarchy.
- Avoid excessive gradients, decorative elements, and unnecessary cards.
- Use realistic dummy data.
- Never upload confidential company data, credentials, or production records to Stitch.
- Generate only one requested screen at a time.
- Do not generate additional screens or variants without approval.
- Save approved designs and design references inside `design/`.

## Frontend Rules

- Next.js App Router.
- TypeScript.
- Tailwind CSS.
- shadcn/ui.
- TanStack Query.
- Reusable components.
- Separate mock JSON data from UI components.
- Frontend must communicate with backend through REST API.
- Frontend must never access PostgreSQL directly.

## Backend Rules

- Next.js Route Handlers.
- TypeScript.
- PostgreSQL and Prisma.
- Modular monolith architecture.
- Business logic must not be placed directly inside route handlers.
- Authorization and workflow validation must be enforced on the backend.

## Token Efficiency

- Read only documents relevant to the current task.
- Do not repeatedly read the entire documentation directory.
- Do not run automated Stitch design loops.
- Do not generate multiple design variants unless requested.
- Do not implement unapproved designs.
- Reuse approved design tokens and existing components.
- Stop after completing the explicitly requested scope.
