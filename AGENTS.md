# IT Project Management System

## Project Structure

- `src/app/`: Fullstack Next.js App Router pages and future `/api/v1` Route Handlers.
- `src/server/`: Future server-only domain modules, database access, and security.
- `data_dummy/`: Development-only synthetic fixtures.
- `prisma/`: Future PostgreSQL schema and migrations.
- `docs/phase-1/`: Product requirements and business rules.
- `docs/phase-2/`: Design and technical specification.
- `docs/phase-3/`: Implementation specification.
- `design/`: Existing design references and design system; preserve `design/screens/` and `design/implementation/`.
- `contracts/`: Shared API contracts.
- `deployments/`: Deployment configurations.

## Source of Truth

- Phase 1 v1.1 is the source of truth for product requirements and business rules.
- Phase 2 is the source of truth for technical specifications.
- `DESIGN_SYSTEM.md`, existing approved designs, existing components, and implemented UI patterns guide visual implementation.

Do not redesign or change existing workflows, requirements, permissions, or business rules without explicit approval.

## Current Development Phase

Tahap 4D.0 consolidates the application at the repository root. Tahap 4D.1 implements S04; Tahap 4D.2 implements S05; Tahap 4D.3 implements S06 detail request with development-only preview through the shared data access layer. Login S01 V1 and Dashboard S02 V6 remain approved visual baselines. S04–S06 V2 remain Draft until user review.

The project is in an implementation-first phase. Do not use Stitch MCP, Stitch Skills, or any Stitch tool during implementation unless the user explicitly requests it.

Implement only the frontend scope explicitly requested for each stage. Do not implement backend business logic until explicitly instructed.

## Design Rules

- Use a professional enterprise application style.
- Support light mode and dark mode.
- Prioritize readability, usability, and consistent information hierarchy.
- Avoid excessive gradients, decorative elements, and unnecessary cards.
- Use realistic dummy data.
- Do not generate new designs, images, screenshots, HTML exports, or other visual artifacts.
- Do not take browser screenshots, including temporary screenshots for AI analysis.
- Preserve all existing artifacts in `design/screens/` and `design/implementation/`; do not delete them.
- Use `DESIGN_SYSTEM.md`, existing designs, components, and implemented UI patterns as references. Prioritize reuse and implement directly in source code.
- Visual review is performed manually by the user in the browser.
- Never upload confidential company data, credentials, or production records to Stitch if its use is explicitly requested.

## Frontend Rules

- Next.js App Router.
- TypeScript.
- Tailwind CSS.
- shadcn/ui.
- TanStack Query.
- Reusable components.
- Separate mock JSON data from UI components.
- Keep synthetic fixture data in `data_dummy/`; read it through the data access boundary in development mode only.
- Use one AppShell and shared route configuration for workspace pages.
- Preview authentication is development-only. Production identity, session and authorization must be provided by the backend; do not ship a production bypass.
- Request preview data belongs in one shared fixture and flows through `src/lib/data-access.ts`. Keep administrative state, item decision, and delivery summary separate.
- Frontend must communicate with backend through REST API.
- Frontend must never access PostgreSQL directly.

## Backend Rules

- Next.js Route Handlers under `src/app/api/v1/` in the same application. Keep `/api/v1` usable by mobile and external integrations.
- TypeScript.
- PostgreSQL and Prisma.
- Modular monolith architecture.
- Put future domain logic in `src/server/modules/`, database access in `src/server/database/`, security in `src/server/security/`, and Prisma schema and migrations in `prisma/`. Create directories only when needed.
- Keep server-only modules out of client bundles. Frontend data access must use REST APIs for backend data.
- Business logic must not be placed directly inside route handlers.
- Authorization and workflow validation must be enforced on the backend.

## Next.js Version Guidance

- Before changing Next.js APIs or conventions, read the relevant guide in `node_modules/next/dist/docs/` for the installed version and heed upgrade reminders emitted by the CLI.

## Token Efficiency

- Read only the documents, design references, and repository sections relevant to the current scope. Avoid repeatedly reading whole documents, design images, or the repository.
- Do not run routine browser automation or browser smoke tests. Use a browser only when the user requests it or a concrete technical problem requires it; never take screenshots.
- Run TypeScript checking, lint, and relevant functional tests. Run a production build at milestones, after significant changes, or when technically necessary.
- Avoid redundant documentation; update existing progress records briefly.
- Keep logs and explanations concise. Do not repeat validation without a technical reason.
- Reuse existing components and patterns. Do not implement unapproved designs.
- Stop after completing the explicitly requested scope. Token savings must not reduce code quality, security, UI consistency, or requirement compliance.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
