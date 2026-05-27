# Medalverse — Credential Cloud (assignment)

Monorepo for the **Credential Cloud** front-end and back-end test assignment.

| Folder | Stack | Role |
|--------|--------|------|
| **This repo** | Next.js 16, TypeScript, Tailwind | UI + BFF (`/app/api/*`) |
| **Backend repo** (separate Git) | Go, Gin, PostgreSQL | REST API |

---

## Quick start (full stack)

### Backend

In your **backend** repository:

```bash
cp .env.example .env   # configure DB, JWT, CORS
make migrate-up
make run
```

- API: http://localhost:8080  
- Health: http://localhost:8080/health  

### Frontend (API mode)

In this **frontend** repository:

```bash
cp .env.example .env.local
```

Set in `.env.local`:

```env
APP_DATA_MODE=api
NEXT_PUBLIC_APP_DATA_MODE=api
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080
```

```bash
npm install
npm run dev
```

- App: http://localhost:3000/app/credentials-cloud/credentials  

No login UI is required for local testing — the BFF uses a seed dev account when no token is present.

---

## Assignment steps (PDF mapping)

| Step | Topic | Status / artifact |
|------|--------|-------------------|
| 1–2 | UI / Figma + states | See [`../README.md`](../README.md) |
| 3–6 | Credential logic, sharing, privacy | Implemented in app |
| 7 | Backend + API integration | Backend repo `README.md` |
| **8** | **QA & testing** | **[`QA_CHECKLIST.md`](QA_CHECKLIST.md)** + [`../scripts/qa-verify.sh`](../scripts/qa-verify.sh) |
| 9 | Delivery (GitHub + Vercel) | Separate repos / deploy (see below) |

---

## Step 8 — Run QA before submit

**Automated:**

```bash
# This repo (frontend)
./scripts/qa-verify.sh

# Backend repo (separate clone)
./scripts/qa-verify.sh
```

**Manual:** complete every section in [`QA_CHECKLIST.md`](QA_CHECKLIST.md).

---

## Step 9 — Delivery (outline)

1. Create **two GitHub repositories** (frontend + backend) — do not commit `.env` / `.env.local`.
2. Deploy **frontend** to Vercel (root directory: `frontend`).
3. Set Vercel env vars for API mode (`APP_DATA_MODE`, `NEXT_PUBLIC_API_BASE_URL`, etc.).
4. Host backend (or use provided API URL) with CORS allowing the Vercel origin.
5. Submit **repo links + live Vercel URL**.

See [`../README.md`](../README.md#deploy-vercel) for suggested Vercel variables.

---

## Docs

- [Frontend app README](../README.md)  
- Backend README (separate repository)  
- [QA checklist (Step 8)](QA_CHECKLIST.md)
