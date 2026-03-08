# APIViz

**An interactive API client with real-time request pipeline visualization.**

APIViz is a Postman alternative that lets you *see* what happens during an API call. Every request flows through a visual pipeline — authentication, rate limiting, routing, and transformation — rendered as an animated, interactive flowchart in real time.

```
                     ┌──────────────────────────┐
                     │       API GATEWAY        │
  ┌────────┐         │  ┌──┐ ┌──┐ ┌──┐ ┌──┐     │       ┌──────────────┐
  │ client │───────▶ │  │AU│ │RL│ │RT│ │TX│     │──────▶│ user-service │
  └────────┘         │  │✓ │ │✓ │ │✓ │ │✓ │     │       │ order-service│
                     │  └──┘ └──┘ └──┘ └──┘     │       │ product-svc  │
                     └──────────────────────────┘       └──────────────┘
```

---

## Quick Start

### Prerequisites

- **Node.js** 20 or later
- **Docker** (for PostgreSQL and Redis)

### 1. Clone and install

```bash
git clone <your-repo-url> apiviz
cd apiviz
npx pnpm install
```

### 2. Start the databases

```bash
docker compose up -d
```

This starts **PostgreSQL 16** on port 5432 and **Redis 7** on port 6379.

### 3. Set up your environment

```bash
cp .env.example .env
```

The defaults work out of the box with the Docker containers:

```
DATABASE_URL=postgresql://apiviz:apiviz@localhost:5432/apiviz
REDIS_URL=redis://localhost:6379
SESSION_SECRET=change-me-in-production
CORS_ORIGIN=http://localhost:5173
```

### 4. Run database migrations

```bash
npx pnpm db:generate
npx pnpm db:migrate
```

### 5. Start developing

Open **two terminals** (or use the combined command):

```bash
# Terminal 1 — Backend (port 3000)
npx pnpm dev:server

# Terminal 2 — Frontend (port 5173)
npx pnpm dev:web
```

Or run everything at once:

```bash
npx pnpm dev
```

### 6. Open the app

Go to **http://localhost:5173** in your browser. That's it!

---

## How to Use

### Sending a Request

1. **Pick a method** — Click the method dropdown (GET, POST, PUT, etc.)
2. **Enter a URL** — Type any API URL in the URL bar
3. **Add details** (optional):
   - **Params** tab — Add query parameters
   - **Headers** tab — Add custom headers
   - **Body** tab — Choose JSON, raw, or form data
   - **Auth** tab — Configure authentication
4. **Hit Send** — Click the Send button or press Enter

### Watching the Pipeline

After you send a request, switch to the **Pipeline** tab to see what happens:

| Stage | What it does | Pass | Fail |
|---|---|---|---|
| **Auth** | Checks if your request has valid credentials | ✓ Green checkmark | ✗ Red X → 401 |
| **Rate Limit** | Checks if you're within the request quota | ✓ Shows count (e.g., 5/100 req/min) | ✗ → 429 |
| **Routing** | Finds the right backend service | ✓ Shows target service + port | ✗ → 503 |
| **Transform** | Parses and formats the response | ✓ Response ready | — |

Each stage animates in real time:
- **Orange pulse** = currently checking
- **Green glow** = passed
- **Red shake** = failed (pipeline stops here)

The bottom of the screen shows four status code badges (401, 429, 200, 503). The one matching your result lights up.

### Reading the Response

Switch to the **Response** tab to see:
- **Status code** with color coding (green for 2xx, amber for 4xx, red for 5xx)
- **Response body** with JSON syntax highlighting
- **Headers** from the server
- **Timing** breakdown (DNS, TCP, TLS, TTFB, total)

---

## Tech Stack

### Frontend

| What | Technology |
|---|---|
| Framework | React 19 + TypeScript |
| Build tool | Vite |
| Styling | Tailwind CSS v4 with CSS custom properties |
| State management | Zustand (client state) |
| Animations | Framer Motion |
| Icons | Lucide React |
| Real-time | Socket.IO client |
| Forms | React Hook Form |
| Validation | Zod |

### Backend

| What | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express 5 + TypeScript |
| Database | PostgreSQL 16 (via Drizzle ORM) |
| Cache / Pub-Sub | Redis 7 (via ioredis) |
| WebSocket | Socket.IO |
| HTTP proxy | undici |
| Logging | Pino |
| Validation | Zod (shared with frontend) |

### Monorepo & Tooling

| What | Technology |
|---|---|
| Monorepo orchestration | Turborepo |
| Package manager | pnpm |
| Linting & formatting | Biome |
| Shared types | `@apiviz/shared` package |
| Containerization | Docker Compose |

---

## Architecture

### How the Monorepo is Organized

```
apiviz/
├── packages/
│   └── shared/              ← Zod schemas, TypeScript types, constants
│                               Shared between frontend and backend
├── apps/
│   ├── web/                 ← React frontend (Vite)
│   └── server/              ← Express backend
├── docker-compose.yml       ← PostgreSQL + Redis
└── turbo.json               ← Build orchestration
```

**Three packages, one source of truth.** The `@apiviz/shared` package defines all data shapes as Zod schemas. Both the frontend and backend import from it, so types are always in sync.

### How a Request Flows

When you click **Send**, here's exactly what happens:

```
Browser                    Backend                         Target API
  │                          │                                │
  │  1. WebSocket emit       │                                │
  │  "request:execute"       │                                │
  │ ─────────────────────▶   │                                │
  │                          │                                │
  │  2. "pipeline:stage"     │  AUTH STAGE                    │
  │  ◀─ { auth: checking }   │  Check credentials             │
  │  ◀─ { auth: passed }     │  ✓                             │
  │                          │                                │
  │  3. "pipeline:stage"     │  RATE LIMIT STAGE              │
  │  ◀─ { rateLimit: check } │  Count requests in window      │
  │  ◀─ { rateLimit: passed }│  ✓ 5/100 req/min               │
  │                          │                                │
  │  4. "pipeline:stage"     │  ROUTING STAGE                 │
  │  ◀─ { routing: checking }│  Match URL to service          │
  │  ◀─ { routing: passed }  │  ✓ → product-service:3003      │
  │                          │                                │
  │                          │  5. HTTP request ──────────▶   │
  │                          │  ◀───────── response           │
  │                          │                                │
  │  6. "pipeline:stage"     │  TRANSFORM STAGE               │
  │  ◀─ { transform: passed }│  Parse body, extract headers   │
  │                          │                                │
  │  7. "pipeline:complete"  │                                │
  │  ◀─ { trace, response }  │                                │
  │                          │                                │
```

**Key insight:** Every pipeline stage emits a WebSocket event *before* and *after* it runs. The frontend receives these events in real time and updates the animation state for each stage node independently. This is why you see stages light up one by one.

### Pipeline Stages (Backend)

Each stage is an independent module in `apps/server/src/modules/pipeline/stages/`:

```
pipeline.service.ts          ← Orchestrator: runs stages in sequence
pipeline.emitter.ts          ← Broadcasts events via Socket.IO
stages/
  auth.stage.ts              ← Validates auth config exists
  rate-limit.stage.ts        ← In-memory sliding window counter
  routing.stage.ts           ← Maps URL patterns to services
  transform.stage.ts         ← Response parsing + timing
```

If any stage **fails**, the pipeline stops immediately and returns the error. The frontend shows exactly which stage failed and why.

### State Management (Frontend)

```
┌─────────────────────────────────────────────────────┐
│                    Zustand Stores                   │
│                                                     │
│  requestStore     ← Method, URL, headers, body      │
│  responseStore    ← Status, body, headers, timing   │
│  pipelineStore    ← Per-stage status + metadata     │
│  uiStore          ← Sidebar, panel sizes, theme     │
│                                                     │
└───────────────┬─────────────────────────────────────┘
                │
                │  usePipelineSocket() hook
                │  bridges WebSocket events → store
                │
┌───────────────┴─────────────────────────────────────┐
│                   Socket.IO Client                  │
│                                                     │
│  Listens for:                                       │
│    pipeline:stage    → updates pipelineStore        │
│    pipeline:complete → updates response + pipeline  │
│    pipeline:error    → sets error state             │
│                                                     │
│  Emits:                                             │
│    request:execute   → sends config to backend      │
│                                                     │
└─────────────────────────────────────────────────────┘
```

### Pipeline Visualization Components

The visualization is built from composable pieces:

```
PipelineCanvas                  ← Main container, lays out everything
├── ClientNode                  ← "client" icon on the left
├── PipelineEdge                ← Animated line (dashed when checking)
├── GatewayBox                  ← "API GATEWAY" container
│   └── PipelineStageNode ×4   ← Auth, Rate Limit, Routing, Transform
│       idle     → gray box, abbreviation text (AU, RL, RT, TX)
│       checking → orange pulse, spinning loader
│       passed   → green glow, checkmark, scale pop
│       failed   → red glow, X icon, shake animation
├── PipelineEdge                ← Animated line to services
├── ServiceNode ×3              ← user-service, order-service, product-svc
├── PipelineStatusBar           ← "within limit ✓" / "401 Unauthorized"
├── ProgressDots                ← Four dots with colored progress bar
├── PipelineStageList           ← Detailed stage list with status text
└── StatusCodeFooter            ← 401 / 429 / 200 / 503 badges
```

### Database Schema

```
users ──────────┐
sessions ───────┤ (auth)
oauth_accounts ─┘

workspaces ─────────┐
workspace_members ───┘ (teams)

collections ────────┐
requests ───────────┤ (API requests)
environments ───────┘

request_history ──── (execution logs)
```

All managed by **Drizzle ORM** with type-safe queries. Schemas live in `apps/server/src/db/schema.ts`.

---

## Project Structure

```
apiviz/
│
├── packages/shared/src/
│   ├── schemas/                 # Zod validation schemas
│   │   ├── request.schema.ts    # Request config, auth, body types
│   │   ├── pipeline.schema.ts   # Pipeline events and traces
│   │   ├── collection.schema.ts # Collection CRUD
│   │   └── environment.schema.ts# Environment variables
│   ├── types/                   # TypeScript type definitions
│   │   ├── api.types.ts         # API response shapes
│   │   └── ws-events.types.ts   # WebSocket event contracts
│   └── constants/               # HTTP methods, status codes, stages
│
├── apps/server/src/
│   ├── index.ts                 # Entry point: HTTP + WebSocket server
│   ├── app.ts                   # Express app with middleware
│   ├── db/
│   │   ├── schema.ts            # Drizzle ORM table definitions
│   │   └── connection.ts        # PostgreSQL connection
│   ├── modules/
│   │   ├── pipeline/            # ★ Pipeline engine
│   │   │   ├── pipeline.service.ts   # Stage orchestration
│   │   │   ├── pipeline.emitter.ts   # WebSocket event broadcaster
│   │   │   └── stages/               # Individual stage logic
│   │   ├── request/             # Request execution + proxy
│   │   ├── collection/          # Collection CRUD
│   │   ├── environment/         # Environment CRUD
│   │   └── history/             # Request history
│   ├── websocket/
│   │   └── ws.gateway.ts        # Socket.IO server + event handling
│   ├── middleware/               # CORS, error handling, logging
│   └── lib/                     # Config, logger, Redis client
│
├── apps/web/src/
│   ├── main.tsx                 # React entry point
│   ├── components/
│   │   ├── layout/
│   │   │   └── AppShell.tsx     # Main app layout
│   │   ├── pipeline/            # ★ Pipeline visualization
│   │   │   ├── PipelineCanvas.tsx     # Full visualization layout
│   │   │   ├── PipelineStageNode.tsx  # Animated stage box
│   │   │   ├── GatewayBox.tsx         # API Gateway container
│   │   │   ├── ClientNode.tsx         # Client icon
│   │   │   ├── ServiceNode.tsx        # Backend service nodes
│   │   │   ├── PipelineEdge.tsx       # Animated connection lines
│   │   │   ├── PipelineStatusBar.tsx  # Status message bar
│   │   │   ├── ProgressDots.tsx       # Dot progress indicator
│   │   │   ├── PipelineStageList.tsx  # Stage detail list
│   │   │   └── StatusCodeFooter.tsx   # 401/429/200/503 badges
│   │   ├── request-builder/     # Method, URL, headers, body editors
│   │   ├── response-viewer/     # Status, body, headers, timing
│   │   ├── sidebar/             # Collection tree + navigation
│   │   ├── shared/              # KeyValueEditor, etc.
│   │   └── ui/                  # Button, Badge, StatusBadge
│   ├── stores/                  # Zustand state stores
│   ├── hooks/                   # usePipelineSocket
│   ├── services/                # Socket.IO client singleton
│   └── styles/                  # Tailwind CSS + design tokens
│
└── docker-compose.yml           # PostgreSQL 16 + Redis 7
```

---

## Available Scripts

Run from the project root:

| Command | What it does |
|---|---|
| `npx pnpm dev` | Start all apps in development mode |
| `npx pnpm dev:web` | Start only the frontend (port 5173) |
| `npx pnpm dev:server` | Start only the backend (port 3000) |
| `npx pnpm build` | Build all packages for production |
| `npx pnpm type-check` | Run TypeScript type checking |
| `npx pnpm lint` | Run Biome linter |
| `npx pnpm db:generate` | Generate database migrations |
| `npx pnpm db:migrate` | Apply database migrations |
| `npx pnpm db:seed` | Seed database with sample data |

---

## Design System

APIViz uses a **"Dark Terminal Luxe"** theme — deep near-black backgrounds with precise neon accent colors.

| Element | Color |
|---|---|
| GET requests | Cyan `#22d3ee` |
| POST requests | Purple `#a78bfa` |
| PUT requests | Yellow `#fbbf24` |
| DELETE requests | Red `#f43f5e` |
| Stage passed | Green `#4ade80` |
| Stage failed | Red `#f43f5e` |
| Stage checking | Amber `#f59e0b` |
| 2xx responses | Green |
| 4xx responses | Amber |
| 5xx responses | Red |

Fonts: **JetBrains Mono** for code and technical elements, **IBM Plex Sans** for body text.

---

## License

MIT
