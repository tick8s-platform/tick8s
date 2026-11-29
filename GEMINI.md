# 🤖 Google Antigravity & Gemini System Instructions (GEMINI.md)

> **Antigravity Rule**: This document is automatically loaded by Google Antigravity and Gemini-family models operating in the **Tick8's** workspace. It provides explicit protocols for Antigravity native tools, MCP server usage, subagent delegation, and zero-latency skill activation.

---

## ⚡ 1. Primary Operating Invariants for Gemini / Antigravity

1. **Docker-Free Execution**:
   - Never require or spawn Docker containers for GitHub operations or Git sync. All GitHub interactions use `@modelcontextprotocol/server-github` via `.mcp.json` or local `gh` / `git` CLI commands.
2. **Strict Git Safety Protocols**:
   - Never run `git clean -fd` or destructive resets (`git reset --hard`) without checking `git status` first.
   - Strictly protect credentials: `.gitignore` protects `.mcp.json`, `.env*`, `context-files/keys.txt`, and private keys.
3. **TypeScript & Engineering Standards**:
   - Zero `any` types. Strongly-typed interfaces for all component props, API payloads, and state models.
   - Always handle the 3 fundamental states: loading (skeleton shimmer), empty (actionable call-to-action), and error (retryable banner).
   - Strict versioned endpoints: All backend routes follow `/api/v1/`.
4. **Strict Zero-Credit-Card Architecture (No Oracle Cloud / No VPS)**:
   - The developer does NOT have a credit card. Oracle Cloud Infrastructure (OCI) Always Free and standard VPS hosting providers require credit card verification.
   - Strictly prohibit and eliminate Oracle Cloud or any VPS dependencies. Use 100% free, card-free services: Supabase PostgreSQL 17 FTS (`pg_trgm`) for search, client browser HTML5 canvas for image transcoding, and GitHub Actions cron for encrypted nightly database backups.
5. **Mandatory Harvested GitHub Repositories Adoption**:
   - Always reference and build upon the 13 permissive MIT/Apache-2.0 open-source GitHub repositories cataloged in `context-files/HARVESTED_OPEN_SOURCE_MODULES.md` (`@atlaskit/pragmatic-drag-and-drop`, `node-redlock`, `bullmq`, `tigerbeetle` ledger model, `otpauth`, `flutter-nearby-connections`, `mobile_scanner`, `razorpay-node`, `node-qrcode`, `@react-pdf/renderer`, `@orama/orama`, `react-image-crop`, `browser-image-compression`, `dexie`, `vibration`, `audioplayers`, `gstin-validator`) for core mathematical, locking, search, transcoding, offline storage, and hardware sync mechanics. Do not code low-level primitives from scratch.

---

## 🎨 2. Anti-Slop Visual Design Invariants

Whenever writing Next.js components, Tailwind classes, or marketing pages, immediately invoke:
- **`design-taste-frontend`** + **`anti-slop-antislop-ui`**

### Non-Negotiable Styling Directives:
- **Display Typography**: `font-display` ("Plus Jakarta Sans", sans-serif, weights 600/700/800).
- **Tabular / Monospace Typography**: `font-mono` ("JetBrains Mono", monospace) for all prices (`₹499`), ticket IDs, QR signatures, and timestamps.
- **Palette Tokens**:
  - Background: `#090D16` (Deep Obsidian Void)
  - Primary CTA / Highlight: `#00FFA3` (Electric Mint)
  - Card Glass Surface: `rgba(18, 26, 43, 0.75)` with `backdrop-blur-md`
  - Border: `rgba(255, 255, 255, 0.08)`
  - Text Primary: `#F0F4F8` (Ghost White)
  - Text Muted: `#8B9BB4` (Slate Muted)
- **Chamfered Card Silhouette**: 45° cut corners on ticket badges and conversion buttons.
- **Micro-interactions**: Use `transitions-dev` with fluid spring physics. Avoid linear transforms.

---

## 🔌 3. Configured MCP Tool Calling Protocols

Antigravity models have direct access to specialized MCP tools. Prefer calling these tools directly over improvising bash workarounds:

| Server | Tool Prefix / Name | Primary Antigravity Use Case |
| :--- | :--- | :--- |
| **`github`** | `mcp_github_*` | Creating PRs, updating branch files, managing issues, and reviewing code diffs. |
| **`agentation`** | `agentation_get_all_pending`, `agentation_resolve` | Resolving live on-page browser visual annotations left by the user during development. |
| **`21st`** | `video_search_blocks`, `get_component`, `get_theme` | Harvesting high-converting React, Tailwind, and shadcn component blocks. |
| **`ui-skills`** | `get_skill`, `list_skills` | Auditing mobile viewports, WCAG AA contrast, and layout standards. |
| **`whatfontis`** | `identify_font` | Detecting exact typography from event posters, flyers, or mockup screenshots. |
| **`supabase`** | `list_tables`, `execute_sql`, `apply_migration` | Live Supabase schema inspection, executing SQL DDL, and verifying database RLS policies. |
| **`vercel`** | Remote Vercel deployment tools | Inspecting build logs, edge function metrics, and domain health. |

---

## 🧭 4. Gemini Quick-Trigger Decision Matrix

Before tackling any prompt, activate the designated skills from `.agents/skills/`:

| When the User Asks For... | Immediately Invoke Skills |
| :--- | :--- |
| **Creating / redesigning UI or landing pages** | `design-taste-frontend`, `anti-slop-antislop-ui`, `ui-ux-pro-max`, `baseline-ui` |
| **Mobile responsiveness & gate scanner views** | `anti-slop-antislop-layoutmobile`, `anti-slop-antislop-human` |
| **Animations, micro-interactions, page transitions** | `transitions-dev`, `transitions-polish`, `fixing-motion-performance` |
| **Distributed locking, ticket holds, Redis caching** | `caching`, `consistency-coordination`, `system-design` |
| **Database schemas, DDL, migrations, RLS** | `database-schema-designer`, `supabase` MCP |
| **API routes, contracts, and Zod validation** | `api-design`, `backend-to-frontend-handoff-docs` |
| **Security audit, pre-push verification, PR review** | **`security-audit` (Cloudflare)**, `codeguard`, `owasp-top-10-web`, `secrets-scan` |
| **Visual on-page feedback / user annotations** | `agentation` MCP (`agentation_get_all_pending`) |
| **Git commits & staging** | `commit-work`, `reducing-entropy` |

---

## 🛡️ 5. Pre-Push & Pre-Deploy Mandatory Gate

> [!IMPORTANT]
> **No code may be pushed to GitHub or deployed to Vercel/Render without running the security gate.**

1. Scan all modified files using `security-audit` (`cloudflare/security-audit-skill`) and `codeguard`.
2. Ensure no secrets are leaked using `secrets-scan`. Verify `.env`, `.env.local`, `.mcp.json`, and `context-files/keys.txt` remain untracked.
3. Validate that every database table in Supabase has `ENABLE ROW LEVEL SECURITY` and explicit RLS policies.
4. Verify that all external webhooks (Razorpay, Clerk) validate signatures with their respective cryptographic secrets before processing payloads.
