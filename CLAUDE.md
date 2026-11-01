# 🤖 Anthropic Claude Code Instructions (CLAUDE.md)

> **Authority**: Instructions for Claude Code CLI and Anthropic AI models working in **Tick8's**.

---

## 🏛️ Operating Guidelines
- **Build & Dev Commands**:
  - `npm run dev`: Starts local Next.js frontend (Port 3000) and Fastify API (Port 8000).
  - `npm run build`: Type-checks and builds all workspace packages.
  - `npm run typecheck`: Runs strict TypeScript check (`tsc --noEmit`).
  - `npx agentation-mcp doctor`: Checks health of local Agentation visual annotation server.
- **Git & Safety**:
  - Never run `git clean -fd` or destructive resets.
  - Never commit secrets. Ensure `.env`, `.env.local`, `.mcp.json`, and `context-files/keys.txt` are untracked.
  - Format commits using Conventional Commits (`feat:`, `fix:`, `chore:`, `refactor:`).
- **Security Mandate**:
  - Always run `security-audit` (`cloudflare/security-audit-skill`) and `codeguard` before staging or pushing changes.

---

## 🎨 Visual Design Standard (Anti-Slop)
- **Display Font**: Plus Jakarta Sans (`font-display`).
- **Monospace Font**: JetBrains Mono (`font-mono`) for prices, ticket serials, and timestamps.
- **Color Tokens**:
  - Background: `#090D16` (Deep Obsidian Void)
  - Accent / Primary: `#00FFA3` (Electric Mint)
  - Card Glass: `rgba(18, 26, 43, 0.75)` with `backdrop-blur-md`
  - Border: `rgba(255, 255, 255, 0.08)`
- **Silhouettes**: Chamfered 45° angled corners for ticket badges and buttons.
- **Animations**: Staggered spring physics using `transitions-dev`.

---

## 🧭 Skills Reference (.agents/skills)
- **UI & Design**: `design-taste-frontend`, `anti-slop-antislop-ui`, `ui-ux-pro-max`, `transitions-dev`.
- **System Design & Locking**: `system-design`, `architecture-designer`, `caching`, `consistency-coordination`.
- **Security & Vulnerabilities**: `security-audit`, `codeguard`, `owasp-top-10-web`, `secrets-scan`.
- **Visual Feedback**: Agentation tools (`agentation_get_all_pending`, `agentation_resolve`).
