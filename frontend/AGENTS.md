<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Current frontend phase

- Tahap 4C.2 implements Login S01 from approved V1. Preserve the 4C.1 foundation and Dashboard S02/V6 visual design.
- Keep one workspace AppShell. Put shared workspace types in `src/types/`, route metadata in `src/config/`, and fixture reads behind `src/lib/data-access.ts`.
- Keep all synthetic fixture JSON in `data_dummy/` and serve it only in development mode. Backend integration remains a later, explicitly authorized task.
- Do not create pages, login, backend logic, or new design variants unless the task explicitly requests them.
- Login preview is development-only; keep credentials synthetic, session in an HttpOnly cookie, and redirect targets internal. Production authentication belongs to backend integration.
