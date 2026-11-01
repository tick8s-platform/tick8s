# Technical Requirements Document (TRD)
# Project Name: Tick8’s™
### The Hyperlocal Event Management OS & Hybrid Ticketing Infrastructure
**Document Classification:** Engineering Master Blueprint & Technical Specification  
**Author:** Principal System Architect & Lead Backend Engineer  
**Target Release:** v1.0 Production MVP (Genesis Fest Sasaram Pilot & Regional Tier-2/3 Rollout)  
**Infrastructure Strategy:** Zero-Cost Cloud Free-Tier Stack (Vercel, Render, Supabase, Clerk, Upstash, Oracle Cloud)

---

## 1. System Architecture Overview

Tick8’s is architected as an edge-resilient, distributed hybrid ticketing and event operating system. The platform bridges low-latency cloud environments with physical, network-blackout venue perimeters (0 kbps throughput) through a decentralized, 3-tier validation mesh.

```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                          TICK8'S™ DISTRIBUTED SYSTEM TOPOLOGY                               │
├─────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                             │
│  [ CLIENT APPLICATIONS — VERCEL FREE HOBBY TIER ]                                           │
│  ┌───────────────────────────┐  ┌───────────────────────────┐  ┌──────────────────────────┐ │
│  │ Consumer Discovery (PWA)  │  │ Organizer Web OS          │  │ Promoter Mobile POS PWA  │ │
│  │ Next.js 16 (React 19)     │  │ Next.js 16 (React 19)     │  │ Next.js 16 / Vite PWA    │ │
│  │ Tailwind v4, Zustand 5    │  │ RBAC Matrix, Live Odometer│  │ Offline Float Ledger     │ │
│  └─────────────┬─────────────┘  └─────────────┬─────────────┘  └────────────┬─────────────┘ │
│                │                              │                             │               │
│                └───────────────────────┬──────┴─────────────────────────────┘               │
│                                        │ HTTPS / WSS / JWT                                  │
│                                        ▼                                                    │
│  [ AUTH & IDENTITY — CLERK FREE TIER (10K MAU) ]                                            │
│  ┌────────────────────────────────────────────────────────────────────────────────────────┐ │
│  │ Clerk Authentication Engine (Phone/SMS OTP, Multi-Tenant Org Claims, Webhooks)         │ │
│  └─────────────────────────────────────┬──────────────────────────────────────────────────┘ │
│                                        │ Bearer JWT (Verified via JWKS)                     │
│                                        ▼                                                    │
│  [ CORE BACKEND API — RENDER FREE WEB SERVICE (512MB RAM, SHARED VCPU) ]                    │
│  ┌────────────────────────────────────────────────────────────────────────────────────────┐ │
│  │ Fastify 5 / Node.js 24 LTS API Microservice (Schema-Validated via Zod 4, High-Thruput) │ │
│  │ • Order & Ticketing Engine (SELECT FOR UPDATE Inventory Reservation)                   │ │
│  │ • Promoter POS Cash Engine (Atomic Float Deductions & OTP Handshake)                   │ │
│  │ • Gate Manifest Generator (Compressed AES-256 Encrypted SQLite Blobs)                  │ │
│  │ • Keepalive Ping Worker (14-minute cron to eliminate Render cold starts)               │ │
│  └─────────────┬───────────────────────┬────────────────────────────┬─────────────────────┘ │
│                │                       │                            │                       │
│                ▼                       ▼                            ▼                       │
│  [ DISTRIBUTED CACHE & LOCKS ]  [ PRIMARY DATABASE & MEDIA ] [ AUXILIARY ENGINE (IF NEEDED)│
│  ┌───────────────────────────┐  ┌──────────────────────────┐ ┌────────────────────────────┐│
│  │ Upstash Serverless Redis  │  │ Supabase (Free Tier)     │ │ Oracle Cloud Always Free   ││
│  │ • 30-min Seat Locks       │  │ • PostgreSQL 16 (RLS)    │ │ • 200 GB NVMe Storage      ││
│  │ • Promoter Daily Floats   │  │ • Supavisor (Port 6543)  │ │ • 24 GB RAM / 4 ARM OCPUs  ││
│  │ • @upstash/ratelimit      │  │ • Supabase Storage (1GB) │ │ • Self-hosted Typesense    ││
│  └───────────────────────────┘  └──────────────────────────┘ └────────────────────────────┘│
│                                                                                             │
│  [ ZERO-NETWORK PHYSICAL GATE PERIMETER ]                                                   │
│  ┌────────────────────────────────────────────────────────────────────────────────────────┐ │
│  │ Native Bouncer App (Flutter / Dart Standalone Android APK)                             │ │
│  │ • Local Database: Encrypted SQLite Cipher (Pre-downloaded Manifest <3MB for 3.5k tix)  │ │
│  │ • Local Validation: RFC 6238 TOTP 15s Window Hash Matching (<10ms latency)             │ │
│  │ • Gate-to-Gate Mesh: Google Nearby Connections BLE Gossip Mesh (80m radio, <150ms lock)│ │
│  └────────────────────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
```

### 1.1 Regional Latency & Hosting Strategy
To provide sub-100ms response times across Tier-2/3 Indian regional networks (Bihar/Eastern UP):
- **Frontends (Vercel):** Edge routing deploys static HTML/JS assets to Mumbai (`bom1`) edge nodes with aggressive service-worker caching for PWA offline execution.
- **Backend (Render):** Fastify microservice deployed in the nearest available Asian region (`singapore` or `frankfurt`), utilizing HTTP keepalive pings every 14 minutes to eliminate the 50-second free-tier container spin-down.
- **Database (Supabase):** Provisioned in `ap-south-1` (Mumbai) to ensure single-digit millisecond network hops between the database and Indian payment gateways.
- **Cache (Upstash):** Serverless Redis deployed in the Mumbai region with sub-15ms REST/TCP access.

---

## 2. Database Schema & Data Models (PostgreSQL 16 on Supabase)

The database schema utilizes PostgreSQL 16 extensions (`uuid-ossp`, `pgcrypto`), strict Row-Level Security (RLS) for tenant isolation, and connection pooling through Supavisor (port `6543`).

```sql
-- ============================================================================
-- TICK8'S™ MASTER PRODUCTION RELATIONAL DDL (SUPABASE / POSTGRESQL 16)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- CUSTOM ENUMS
CREATE TYPE event_lifecycle_status AS ENUM ('DRAFT', 'UPCOMING', 'LIVE', 'DOORS_OPEN', 'MEMORIES', 'SETTLED', 'ARCHIVED');
CREATE TYPE task_kanban_status AS ENUM ('PENDING', 'IN_PROGRESS', 'OVERDUE', 'BLOCKED', 'COMPLETED');
CREATE TYPE task_severity_level AS ENUM ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW');
CREATE TYPE payment_gateway_rail AS ENUM ('RAZORPAY_UPI', 'CASHFREE_SPLIT', 'PROMOTER_CASH', 'COMPLIMENTARY');
CREATE TYPE ticket_scan_status AS ENUM ('VALID', 'SCANNED', 'REVOKED', 'DUPLICATE_ATTEMPT');

-- 1. ORGANIZATIONS (Multi-Tenant Workspaces)
CREATE TABLE organizations (
    org_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    clerk_org_id VARCHAR(255) UNIQUE NOT NULL, -- Synced from Clerk
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    logo_url TEXT,
    billing_plan VARCHAR(50) DEFAULT 'FREE_TIER',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. USERS & ORGANIZATION MEMBERS (RBAC Bridge)
CREATE TABLE users (
    user_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    clerk_user_id VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(255),
    email VARCHAR(255),
    role VARCHAR(50) DEFAULT 'CONSUMER', -- 'SUPER_ADMIN', 'ORGANIZER', 'PROMOTER', 'BOUNCER', 'CONSUMER'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE organization_members (
    member_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    org_id UUID NOT NULL REFERENCES organizations(org_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    permissions JSONB NOT NULL DEFAULT '{"events":["VIEW","EDIT"],"finances":["VIEW"]}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(org_id, user_id)
);

-- 3. EVENTS & LOGISTICS
CREATE TABLE events (
    event_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    org_id UUID NOT NULL REFERENCES organizations(org_id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(100) NOT NULL,
    category VARCHAR(100) NOT NULL,
    about_markdown TEXT,
    state VARCHAR(100) NOT NULL,
    district VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL,
    venue_name VARCHAR(255) NOT NULL,
    venue_address TEXT NOT NULL,
    google_maps_url TEXT,
    start_date DATE NOT NULL,
    start_time TIME NOT NULL,
    duration_hours NUMERIC(4,2),
    banner_16_9_url TEXT,
    banner_4_3_url TEXT,
    banner_2_39_url TEXT,
    banner_2_75_url TEXT,
    status event_lifecycle_status DEFAULT 'DRAFT',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. SMART TICKET TIERS & VOLUME RULES
CREATE TABLE ticket_tiers (
    tier_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    badge_style VARCHAR(50) DEFAULT 'MINT',
    base_price NUMERIC(10,2) NOT NULL,
    seat_capacity INT NOT NULL,
    seats_sold INT DEFAULT 0,
    min_group_purchase INT DEFAULT 1,
    max_group_purchase INT DEFAULT 10,
    group_discount_percentage NUMERIC(5,2) DEFAULT 0.00,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT check_capacity CHECK (seats_sold <= seat_capacity)
);

-- 5. ORDERS & TRANSACTIONS
CREATE TABLE orders (
    order_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(user_id),
    promoter_id UUID,
    rail payment_gateway_rail NOT NULL,
    gateway_order_id VARCHAR(255) UNIQUE, -- Razorpay order_id / Cashfree tx_id
    gateway_payment_id VARCHAR(255),
    gross_amount NUMERIC(10,2) NOT NULL,
    discount_amount NUMERIC(10,2) DEFAULT 0.00,
    convenience_fee NUMERIC(10,2) NOT NULL,
    net_host_amount NUMERIC(10,2) NOT NULL,
    status VARCHAR(50) DEFAULT 'PENDING', -- 'PENDING', 'SUCCESS', 'FAILED', 'REFUNDED'
    idempotency_key VARCHAR(255) UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. PROMOTERS & CASH LEDGER
CREATE TABLE promoters (
    promoter_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    referral_code VARCHAR(50) UNIQUE NOT NULL,
    target_quota INT DEFAULT 50,
    max_daily_float NUMERIC(10,2) DEFAULT 10000.00,
    current_cash_held NUMERIC(10,2) DEFAULT 0.00,
    commission_rate_percent NUMERIC(5,2) DEFAULT 10.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE promoter_cash_ledger (
    entry_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    promoter_id UUID NOT NULL REFERENCES promoters(promoter_id) ON DELETE CASCADE,
    order_id UUID NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
    amount_collected NUMERIC(10,2) NOT NULL,
    promoter_commission NUMERIC(10,2) NOT NULL,
    net_host_payable NUMERIC(10,2) NOT NULL,
    reconciled_with_host BOOLEAN DEFAULT FALSE,
    host_reconciliation_otp VARCHAR(6),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. TICKETS & DYNAMIC TOTP ENCRYPTION
CREATE TABLE tickets (
    ticket_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
    event_id UUID NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    tier_id UUID NOT NULL REFERENCES ticket_tiers(tier_id) ON DELETE CASCADE,
    promoter_id UUID REFERENCES promoters(promoter_id),
    attendee_name VARCHAR(255) NOT NULL,
    attendee_phone VARCHAR(20) NOT NULL,
    attendee_roll_no VARCHAR(100),
    attendee_institution VARCHAR(255),
    totp_secret VARCHAR(64) NOT NULL, -- 32-byte secret seed for RFC 6238 TOTP
    digital_signature TEXT NOT NULL, -- HMAC-SHA256(ticket_id + event_id + secret)
    scan_status ticket_scan_status DEFAULT 'VALID',
    scanned_at TIMESTAMP WITH TIME ZONE,
    scanned_gate VARCHAR(100),
    scanned_by_bouncer VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. GATE SCANNERS & BOUNCER PROVISIONING
CREATE TABLE gate_scanners (
    scanner_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    bouncer_name VARCHAR(100) NOT NULL,
    temporary_pin_hash VARCHAR(255) NOT NULL,
    gate_name VARCHAR(100) NOT NULL,
    device_fingerprint VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. PROJECT MANAGEMENT (248-TASK KANBAN OS)
CREATE TABLE project_workstreams (
    stream_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    owner_id UUID REFERENCES organization_members(member_id),
    progress_percent INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE project_tasks (
    task_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    stream_id UUID NOT NULL REFERENCES project_workstreams(stream_id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    assignee_id UUID REFERENCES organization_members(member_id),
    status task_kanban_status DEFAULT 'PENDING',
    severity task_severity_level DEFAULT 'MEDIUM',
    due_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITH TIME ZONE
);

-- PERFORMANCE INDEXES (SUB-10MS DATABASE ACCESS)
CREATE INDEX idx_tickets_event_scan ON tickets(event_id, scan_status);
CREATE INDEX idx_tickets_phone ON tickets(attendee_phone);
CREATE INDEX idx_orders_gateway ON orders(gateway_order_id);
CREATE INDEX idx_promoter_ledger ON promoter_cash_ledger(promoter_id, reconciled_with_host);
CREATE INDEX idx_tasks_event_stream ON project_tasks(event_id, stream_id, status);
```

---

## 3. Core API Endpoints (Fastify 5 / Node.js 24 LTS)

All endpoints utilize standard JSON envelopes, strict Zod schema validation, and appropriate HTTP status codes.

### Endpoint 1: Initiate Order & Razorpay UPI Intent
- **Route:** `POST /api/v1/orders/initiate`
- **Auth:** Public / Clerk Session JWT (Optional for guest checkouts)
- **Description:** Atomically reserves ticket inventory in Upstash Redis for 10 minutes and generates a signed Razorpay UPI order payload.

**Request Payload:**
```json
{
  "eventId": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
  "tierId": "4a2c5e8b-1a3f-4e7c-9b12-8c9d0e1f2a3b",
  "quantity": 4,
  "attendeeName": "Rahul Kumar",
  "attendeePhone": "+919876543210",
  "attendeeRollNo": "SAS-2026-NEET-042",
  "attendeeInstitution": "Genesis Coaching Institute",
  "referralCode": "PRIYA10"
}
```

**Response Payload (201 Created):**
```json
{
  "status": "SUCCESS",
  "data": {
    "orderId": "e3b0c442-98fc-1c14-9afb-f4c599684804",
    "gatewayOrderId": "order_PVx98QkLz12mNp",
    "amount": 675.00,
    "currency": "INR",
    "discountApplied": 159.20,
    "convenienceFee": 38.20,
    "expiresAt": "2026-11-01T21:45:00.000Z",
    "upiIntentPayload": {
      "merchantVpa": "tick8s@icici",
      "merchantName": "Tick8s Genesis Fest",
      "transactionNote": "Genesis 2026 Squad Pass (4 Tix)"
    }
  }
}
```

**Error Handling:**
- `400 Bad Request`: Validation failure (invalid phone regex, missing mandatory fields).
- `409 Conflict`: `INSUFFICIENT_SEAT_INVENTORY` (requested seats exceed available capacity).
- `429 Too Many Requests`: Rate limit exceeded (`@upstash/ratelimit`).

---

### Endpoint 2: Razorpay Payment Webhook Ingestion
- **Route:** `POST /api/v1/webhooks/razorpay`
- **Auth:** HMAC-SHA256 Header Signature Verification (`X-Razorpay-Signature`)
- **Description:** Verifies payment authenticity, idempotently provisions tickets in Supabase, and triggers WhatsApp pass delivery.

**Request Payload:**
```json
{
  "entity": "event",
  "account_id": "acc_BFK198xyz",
  "event": "payment.captured",
  "payload": {
    "payment": {
      "entity": {
        "id": "pay_PVx98xyz123",
        "order_id": "order_PVx98QkLz12mNp",
        "amount": 67500,
        "currency": "INR",
        "status": "captured",
        "method": "upi",
        "vpa": "rahul@oksbi"
      }
    }
  }
}
```

**Response Payload (200 OK):**
```json
{
  "status": "PROCESSED",
  "orderId": "e3b0c442-98fc-1c14-9afb-f4c599684804",
  "ticketsGenerated": 4,
  "whatsappDispatched": true
}
```

**Error Handling:**
- `400 Bad Request`: `INVALID_HMAC_SIGNATURE` (request spoofing detected).
- `200 OK`: Duplicate webhook detected (idempotency key matches in Upstash Redis, ignores replay).
- `500 Internal Error`: Database commit failure (Razorpay will retry with exponential backoff).

---

### Endpoint 3: Promoter In-Person Cash Pass Issuance
- **Route:** `POST /api/v1/promoters/pos/issue-cash-ticket`
- **Auth:** Clerk Bearer Token (User must carry `role: 'PROMOTER'`)
- **Description:** Executes atomic ticket issuance for physical cash, updates promoter daily cash float in Upstash Redis, and records ledger entries.

**Request Payload:**
```json
{
  "eventId": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
  "tierId": "4a2c5e8b-1a3f-4e7c-9b12-8c9d0e1f2a3b",
  "attendeeName": "Rohan Kumar",
  "attendeePhone": "+919876543210",
  "attendeeRollNo": "SAS-2026-0842",
  "attendeeInstitution": "Genesis Coaching Sasaram",
  "cashCollected": 199.00
}
```

**Response Payload (201 Created):**
```json
{
  "status": "SUCCESS",
  "data": {
    "ticketId": "f7c1d332-87eb-2b23-8bef-e3b488573703",
    "attendeeName": "Rohan Kumar",
    "serializedBadgeCode": "GEN-VIP-0842",
    "whatsappDispatch": "DELIVERED",
    "promoterFloat": {
      "currentHeld": 6965.00,
      "maxFloat": 10000.00,
      "commissionEarned": 19.90
    }
  }
}
```

**Error Handling:**
- `403 Forbidden`: `FLOAT_LIMIT_EXCEEDED` (promoter holds ≥ ₹10,000 cash; requires host OTP reconciliation).
- `404 Not Found`: `TIER_NOT_FOUND` or `EVENT_NOT_ACTIVE`.
- `409 Conflict`: `TIER_SOLD_OUT`.

---

### Endpoint 4: Bouncer Offline Encrypted Manifest Download
- **Route:** `GET /api/v1/gate/manifest/:eventId`
- **Auth:** Temporary 4-Digit Bouncer PIN + Device Fingerprint
- **Description:** Pre-downloads an AES-256 encrypted SQLite manifest blob containing compressed ticket records (<3MB) for zero-internet gate defense.

**Request Headers / Query:**
```
GET /api/v1/gate/manifest/9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d HTTP/1.1
X-Bouncer-PIN: 7492
X-Device-Fingerprint: SAMSUNG-SM-A546E-ANDROID-14
```

**Response Payload (200 OK):**
```json
{
  "status": "SUCCESS",
  "data": {
    "manifestVersion": 14,
    "totalRecords": 3480,
    "eventTitle": "Genesis Fest 2026",
    "gateAssigned": "Gate 1 (North Entry)",
    "hmacValidationKey": "9a38f71b9c24e5a87123bfde49021c...",
    "blobEncryption": "AES-256-GCM",
    "manifestDownloadUrl": "https://[supabase-project].supabase.co/storage/v1/object/public/manifests/genesis_v14.db.aes"
  }
}
```

**Error Handling:**
- `401 Unauthorized`: `INVALID_BOUNCER_PIN` or `INACTIVE_SCANNER`.
- `403 Forbidden`: `EVENT_NOT_IN_DOORS_OPEN_STATE`.

---

### Endpoint 5: Batch Offline Ticket Synchronization
- **Route:** `POST /api/v1/gate/sync-batch`
- **Auth:** Temporary Bouncer Session Token
- **Description:** Ingests queued ticket scans accumulated locally during zero-network cellular outages upon re-establishing connection.

**Request Payload:**
```json
{
  "eventId": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
  "scannerId": "b8a1c992-12ef-4c23-9b12-9c0d1e2f3a4b",
  "batchSize": 3,
  "scans": [
    {
      "ticketId": "f7c1d332-87eb-2b23-8bef-e3b488573703",
      "scannedAt": "2026-11-01T18:42:15.120Z",
      "gate": "Gate 1",
      "scanResult": "VALID"
    },
    {
      "ticketId": "e3b0c442-98fc-1c14-9afb-f4c599684804",
      "scannedAt": "2026-11-01T18:42:30.450Z",
      "gate": "Gate 1",
      "scanResult": "VALID"
    },
    {
      "ticketId": "1a2b3c4d-5e6f-7a8b-9c0d-1e2f3a4b5c6d",
      "scannedAt": "2026-11-01T18:43:05.890Z",
      "gate": "Gate 1",
      "scanResult": "DUPLICATE_ATTEMPT"
    }
  ]
}
```

**Response Payload (200 OK):**
```json
{
  "status": "SYNCED",
  "syncedRecords": 3,
  "conflictsDetected": 0,
  "serverTimestamp": "2026-11-01T18:45:10.000Z"
}
```

---

## 4. Payment & Transaction Flow (Critical Execution)

```
[1. Check Availability]
Attendee clicks "Book Tickets"
  ↳ Fastify acquires Upstash Redis lock: SET lock:tier:{id} NX EX 5
  ↳ Checks remaining seat capacity in Upstash cache

[2. Create Gateway Order]
Fastify calls Razorpay Orders API:
  ↳ POST https://api.razorpay.com/v1/orders
  ↳ Payload: { amount: 67500, currency: "INR", receipt: "ord_102", notes: { eventId, tierId } }
  ↳ Inserts record in Supabase 'orders' table (status: 'PENDING')
  ↳ Locks 4 seats in Upstash Redis for 10 minutes: SETEX hold:tier:{id}:{orderId} 600 4

[3. Native UPI Intent Launch]
Client launches native UPI apps via deep-link:
  ↳ upi://pay?pa=tick8s@icici&pn=Tick8s&tr=order_PVx98QkLz12mNp&am=675.00&cu=INR

[4. Webhook Ingestion & Signature Verification]
Razorpay fires webhook: payment.captured
  ↳ Fastify extracts signature from header: X-Razorpay-Signature
  ↳ Computes expected signature: HMAC_SHA256(raw_body, RAZORPAY_WEBHOOK_SECRET)
  ↳ Signature validation pass → Check Upstash idempotency key: SETNX processed:{paymentId} 1
  ↳ If key exists → Return 200 OK immediately (idempotency safety)

[5. Atomic Supabase Database Transaction]
BEGIN TRANSACTION:
  ↳ UPDATE orders SET status = 'SUCCESS', gateway_payment_id = 'pay_xxx' WHERE order_id = '...'
  ↳ UPDATE ticket_tiers SET seats_sold = seats_sold + 4 WHERE tier_id = '...'
  ↳ Generate 4 Tickets with unique RFC 6238 TOTP Secrets and HMAC Signatures
  ↳ Release Upstash Redis hold key: DEL hold:tier:{id}:{orderId}
COMMIT TRANSACTION;

[6. Automated Commission & Payout Splits]
0% Cost to Host Paradigm:
  ↳ Gross Box Office: ₹636.80 → Credited 100% to Host Bank Account via Razorpay Route / Cashfree Split
  ↳ Platform Fee: ₹38.20 (6%) → Retained in Tick8's ICICI Primary Account
  ↳ Promoter Commission (if code entered): ₹63.68 (10%) credited to Promoter's UPI VPA

[7. Refund & Cancellation Scenarios]
Organizer triggers emergency cancellation:
  ↳ Fastify executes: POST /v1/payments/{paymentId}/refund
  ↳ Deducts seats_sold from ticket_tiers
  ↳ Marks tickets as 'REVOKED' in Supabase
  ↳ Sends WhatsApp notification broadcast to attendees
```

---

## 5. Authentication & Authorization Security Architecture

### 5.1 Clerk Passwordless Identity & Custom Claims
Authentication is decoupled via **Clerk (Free Tier: 10,000 MAU)**:
- **Consumers & Promoters:** 6-digit SMS/WhatsApp OTP passwordless login. Eliminates password drop-off and support tickets.
- **Organizers:** Multi-tenant organization switching supported natively via Clerk Organizations.
- **Session Tokens:** Clerk issues signed RS256 JWTs containing custom session claims:
```json
{
  "sub": "user_2PXYZ123456",
  "org_id": "org_9b1deb4d_sasaram",
  "org_role": "org:admin",
  "metadata": {
    "role": "ORGANIZER",
    "phone": "+919876543210"
  }
}
```

### 5.2 Fastify Clerk Middleware Verification
Backend verifies incoming tokens statelessly without database lookups using Clerk’s JWKS public keys:
```typescript
import { clerkPlugin, getAuth } from '@clerk/fastify';

server.register(clerkPlugin);

server.addHook('preHandler', async (req, reply) => {
  if (req.routerPath.startsWith('/api/v1/organizer')) {
    const auth = getAuth(req);
    if (!auth.userId || !auth.orgId) {
      return reply.status(401).send({ error: 'UNAUTHORIZED_ACCESS' });
    }
  }
});
```

### 5.3 Granular Role-Based Access Control (RBAC) Matrix

| Operation Scope | Super Admin | Lead Organizer | Team Lead / Security | Campus Promoter | Attendee Consumer |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Manage Organizations & Banking** | ✅ Full | ✅ Org Only | ❌ Denied | ❌ Denied | ❌ Denied |
| **Create/Edit Events & Tiers** | ✅ Full | ✅ Org Only | ❌ Denied | ❌ Denied | ❌ Denied |
| **248-Task Kanban OS (View/Edit)**| ✅ Full | ✅ Org Only | ✅ Workstream | ❌ Denied | ❌ Denied |
| **Bouncer PIN Provisioning** | ✅ Full | ✅ Full | ✅ Gate View | ❌ Denied | ❌ Denied |
| **Promoter Cash Float Reconciliation**| ✅ Full | ✅ Full | ❌ Denied | ❌ Denied | ❌ Denied |
| **Mobile POS In-Person Cash Sales**| ✅ Full | ✅ Full | ❌ Denied | ✅ Self Quota | ❌ Denied |
| **View Personal Digital Pass Wallet**| ✅ Full | ✅ Full | ✅ Full | ✅ Full | ✅ Self Passes |

---

## 6. Infrastructure, CI/CD & Security Hardening

### 6.1 Deployment Pipelines & Environments
```
[DEVELOPMENT]
  • Local Turborepo (pnpm dev)
  • Docker Compose: Supabase local studio, Upstash Redis emulator, Typesense
  • Git feature branch creation

[STAGING / PREVIEW]
  • Trigger: Git Pull Request to 'main'
  • Frontend: Automatic Vercel Preview Deployments (Unique preview URLs)
  • Backend: Render Staging Web Service instance
  • Database: Supabase Staging Database Project branch

[PRODUCTION]
  • Trigger: Git Merge to 'main'
  • Frontend: Vercel Production Deployment with Global Edge Network CDN
  • Backend: Render Production Web Service (Node 24 LTS)
  • Database: Supabase Production PostgreSQL 16 (ap-south-1 Mumbai)
```

### 6.2 Security Best Practices & Attack Defense
1. **DDoS & Checkout Guard via Upstash:**
   ```typescript
   import { Ratelimit } from '@upstash/ratelimit';
   import { Redis } from '@upstash/redis';

   const ratelimit = new Ratelimit({
     redis: Redis.fromEnv(),
     limiter: Ratelimit.slidingWindow(20, '10 s'), // Max 20 checkout hits per 10s per IP
   });
   ```
2. **Render Free-Tier Keepalive Worker:**
   To eliminate Render’s 50-second idle spin-down delay during operational festival hours, an automated GitHub Actions cron workflow executes:
   ```yaml
   name: Render Keepalive Cron
   on:
     schedule:
       - cron: '*/14 * * * *' # Every 14 minutes
   jobs:
     ping:
       runs-on: ubuntu-latest
       steps:
         - run: curl -s -f https://api.tick8s.com/health || true
   ```
3. **Database Connection Pooling via Supavisor:**
   All backend instances connect via Supabase’s Supavisor Transaction Pooler on port `6543`. This multiplexes thousands of incoming stateless requests into fewer than 15 active database connections, strictly respecting the Supabase free tier connection boundary.
4. **Strict CORS Policy:**
   Allowed origins strictly whitelisted to `https://tick8s.com`, `https://organizer.tick8s.com`, and official preview subdomains.

---

## 7. Technical Limitations & Trade-offs (MVP vs. Future Scale)

| Architectural Area | MVP Design Choice (Free Tier Optimized) | Technical Limitation / Risk | Future Refactoring Path at Scale (>100k Users) |
| :--- | :--- | :--- | :--- |
| **Compute & Microservices** | **Monolithic Fastify on Render Free Tier** | 512MB RAM ceiling; potential memory spikes during massive PDF manifest exports. | Migrate backend containers to Amazon ECS Fargate or dedicated Kubernetes (EKS) clusters behind an AWS Application Load Balancer. |
| **Distributed Caching** | **Upstash Serverless Redis (10k cmds/day)** | Hard limit on free daily command quotas during major flash drops. | Upgrade to Upstash Pro or deploy self-hosted Redis Cluster on Oracle Cloud Always Free 24GB instance. |
| **Geospatial Discovery Search** | **PostgreSQL ILIKE / Full-Text Search fallback** | Higher CPU load on Supabase during complex multi-filter queries. | Deploy self-hosted Typesense cluster in Docker on Oracle Cloud Always Free ARM instance (24GB RAM, 200GB NVMe storage). |
| **Gate Synchronization** | **P2P Bluetooth LE Gossip Mesh in Flutter** | Effective radio range capped at 80m between gate scanners; requires initial proximity. | Deploy portable local venue Wi-Fi routers (offline local LAN subnet) paired with central SQLite master server. |
| **Relational Database** | **Supabase Free Tier (500MB DB storage)** | Storage limit caps maximum historical ticket and log archives. | Archive historical past-event records to Oracle Cloud 200GB storage or AWS S3 Cold Glacier storage. |

---

## 8. Summary Checklist for Engineering Kickoff

- [x] Monorepo initialized (`apps/web-consumer`, `apps/web-organizer`, `apps/pwa-promoter`, `apps/mobile-scanner`, `packages/api-core`, `packages/database`).
- [x] Supabase PostgreSQL 16 DDL schema applied via Supabase CLI (`supabase db push`).
- [x] Clerk project configured with Phone/SMS OTP and organization metadata webhooks.
- [x] Upstash Serverless Redis credentials provisioned and verified in Fastify.
- [x] Render web service linked to Git repository with keepalive health check endpoint.
- [x] Vercel project connected with Next.js 16 (React 19) and Tailwind CSS v4 chamfered card CSS.
- [x] Flutter native scanner skeleton armed with AES-256 SQLite manifest engine.

*This Technical Requirements Document serves as the authoritative, engineering-ready blueprint for the development, deployment, and operation of Tick8’s.*
