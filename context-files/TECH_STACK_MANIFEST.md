# Tick8’s™ — Verified Production Tech Stack & Version Manifest (Late 2026)
**Document Classification:** Official Engineering Package Manifest & Runtime Specification  
**Status:** Live Verified against Active Registry & Local Host Runtime (`Node.js v24.18.0`)  
**Parent Blueprint:** [PROJECT_OVERVIEW.md](file:///C:/Users/AARAV%20SONI/Documents/Tick8s/context-files/PROJECT_OVERVIEW.md) • [TICK8S_TRD.md](file:///C:/Users/AARAV%20SONI/Documents/Tick8s/context-files/TICK8S_TRD.md)

---

## 1. Core Toolchain & Runtime Versions

| Tool / Runtime | Verified Version | Distribution / Channel | Notes & Key Capabilities |
| :--- | :--- | :--- | :--- |
| **Node.js** | **v24.18.0** | Active LTS | Confirmed installed on host; native V8 v13 engine, high-speed built-in crypto, native `fetch` stability. |
| **Package Manager** | **pnpm v12.16.1** | Global | Strict dependency isolation, hardlink deduplication, 3x faster package installations. |
| **Monorepo Engine** | **Turborepo v2.11.10** | `turbo@latest` | Fast parallel pipeline execution, remote caching, and task dependency graphs. |
| **TypeScript** | **TypeScript v7.0.2** | `typescript@latest` | Strict type checking, modern ECMAScript decorators, and zero-cost typing overhead. |

---

## 2. Frontend Applications (`web-consumer`, `web-organizer`, `pwa-promoter`)

All web clients are built on **Next.js 16 (App Router)** and **React 19**, deployed globally on **Vercel's Edge Network**:

```json
{
  "name": "@tick8s/web-consumer",
  "private": true,
  "scripts": {
    "dev": "next dev --turbopack",
    "build": "next build",
    "start": "next start"
  },
  "dependencies": {
    "next": "^16.4.3",
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "@clerk/nextjs": "^7.9.23",
    "@supabase/supabase-js": "^2.118.0",
    "@upstash/redis": "^1.40.0",
    "zustand": "^5.0.16",
    "lucide-react": "^1.66.0",
    "clsx": "^2.1.1",
    "tailwind-merge": "^3.0.2",
    "zod": "^4.6.7"
  },
  "devDependencies": {
    "tailwindcss": "^4.3.3",
    "@tailwindcss/postcss": "^4.3.3",
    "typescript": "^7.0.2",
    "@types/node": "^24.0.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0"
  }
}
```

### Key Frontend Framework Advantages:
1. **Next.js 16 + React 19:** Full Server Action integration, zero-waterfall streaming SSR, React Server Components (RSC), and native asset prefetching.
2. **Tailwind CSS v4 (`^4.3.3`):** Uses the modern CSS-first `@theme` configuration engine. Replaces legacy JavaScript configuration files with high-speed CSS variables and custom chamfered polygon clip-paths.
3. **Zustand 5 (`^5.0.16`):** Manages client-side cart states, offline ticket caching in IndexedDB, and instantaneous optimistic UI updates.
4. **Clerk Next.js SDK v7 (`^7.9.23`):** Turnkey phone SMS OTP authentication, session JWT management, and multi-tenant organization switching.

---

## 3. Backend Microservices (`packages/api-core`)

The backend runs as a high-throughput microservice built on **Fastify 5** and **Node.js 24 LTS**, deployed on **Render Free Web Service**:

```json
{
  "name": "@tick8s/api-core",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsup src/server.ts --format esm --dts",
    "start": "node dist/server.js"
  },
  "dependencies": {
    "fastify": "^5.12.7",
    "@fastify/cors": "^10.0.2",
    "@fastify/helmet": "^13.0.1",
    "@fastify/rate-limit": "^10.2.2",
    "@clerk/backend": "^3.26.5",
    "@supabase/supabase-js": "^2.118.0",
    "@upstash/redis": "^1.40.0",
    "@upstash/ratelimit": "^2.2.0",
    "zod": "^4.6.7",
    "razorpay": "^2.9.5",
    "dotenv": "^16.4.7"
  },
  "devDependencies": {
    "typescript": "^7.0.2",
    "tsx": "^4.19.3",
    "tsup": "^8.4.0",
    "@types/node": "^24.0.0"
  }
}
```

### Key Backend Advantages:
1. **Fastify 5 (`^5.12.7`):** Delivers >35,000 requests/sec with low memory overhead, native Zod schema compilation, and clean route encapsulation.
2. **Upstash Serverless Redis (`^1.40.0`):** Operates via stateless HTTP/REST requests, avoiding connection pool limits in serverless and containerized environments.
3. **Clerk Backend SDK v3 (`^3.26.5`):** Validates incoming bearer JWTs statelessly via remote JWKS caching without database latency.

---

## 4. Shared Database & ORM (`packages/database`)

- **Database:** Supabase Managed PostgreSQL 16/17 with Row-Level Security (RLS) enabled across all multi-tenant tables.
- **Connection Pooling:** Connected through **Supavisor (port `6543`)** to support burst traffic from Vercel edge functions while keeping physical connections within the free-tier quota (60 connections).
- **Client Libraries:**
  - `@supabase/supabase-js ^2.118.0` for real-time replication and storage bucket APIs.
  - `pg` + `kysely` (or `drizzle-orm`) for type-safe relational SQL queries.

---

## 5. Mobile Scanner Client (`apps/mobile-scanner`)

- **Framework:** Flutter / Dart (or React Native Expo if preferred).
- **Local Storage:** `sqflite` with SQLite SQLCipher (AES-256 local database encryption).
- **Offline Mesh Transport:** `nearby_connections` (Google Nearby API) for peer-to-peer Bluetooth Low Energy 5.0 and Wi-Fi Direct gossip synchronization across gates within an 80m radius.

---

## 6. Summary of Architectural Version Decisions

| Decision | Old Blueprint (v2.0) | Upgraded Production Standard (v3.1) | Rationale |
| :--- | :--- | :--- | :--- |
| **Node.js** | Node.js 22 LTS | **Node.js 24 LTS (`v24.18.0`)** | Matches local host runtime; native V8 performance gains and enhanced cryptographic speed. |
| **Frontend**| Next.js 15 | **Next.js 16 (`^16.4.3`) + React 19** | React 19 Compiler, full Server Action maturity, and enhanced streaming SSR performance. |
| **Backend** | Fastify 4 / Express | **Fastify 5 (`^5.12.7`)** | Fastify 5 plugin architecture, modern lifecycle hooks, and TypeScript 7 compatibility. |
| **Styling** | Tailwind CSS v3.4 | **Tailwind CSS v4 (`^4.3.3`)** | CSS-first `@theme` configuration, zero JS build overhead, modern polygon clip-paths. |
| **Auth** | Custom SMS / NextAuth | **Clerk v7 (`^7.9.23`)** | Out-of-the-box phone OTP, 10k free MAU, native organization switching, and zero password maintenance. |
| **Cache** | Local Redis Container | **Upstash Serverless Redis (`^1.40.0`)** | Eliminates server maintenance; REST API prevents TCP socket starvation in serverless environments. |
