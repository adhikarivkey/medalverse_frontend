# Step 8 — QA & Testing Checklist (Credential Cloud)

Use this document before submission. Mark each item **Pass / Fail / N/A** and fix any failures.

**App URL (local):** http://localhost:3000/app/credentials-cloud/credentials  
**Backend URL (local):** http://localhost:8080  
**Figma:** [Credential Cloud (Copy)](https://www.figma.com/design/kqvQqEhSaRaZ4rmV0EVl0Z/Credential-Cloud--Copy-?node-id=0-1)

---

## 0. Pre-flight (automated)

From **frontend repo root**:

```bash
chmod +x scripts/qa-verify.sh
./scripts/qa-verify.sh
```

From **backend repo root** (unit tests + API smoke):

```bash
chmod +x scripts/qa-verify.sh
./scripts/qa-verify.sh
```

Expected: frontend `build` passes (required); `lint` passes or only warnings; backend `go test ./...` passes; live API checks pass if backend is running.

| # | Check | Pass |
|---|--------|------|
| 0.1 | Frontend + backend `./scripts/qa-verify.sh` each exit 0 | ☐ |
| 0.2 | `frontend/.env.local` has `APP_DATA_MODE=api` | ☐ |
| 0.3 | No secrets committed (`.env`, `.env.local` in `.gitignore`) | ☐ |

---

## 1. End-to-end flows (API mode, backend ON)

Start backend (`cd backend && make run`) and frontend (`cd frontend && npm run dev`).

### 1.1 Credentials list

| # | Steps | Expected | Pass |
|---|--------|----------|------|
| 1.1.1 | Open credentials dashboard | List loads (no mock-only demo IDs unless seeded in DB) | ☐ |
| 1.1.2 | Hard refresh (F5) | Same data returns from API | ☐ |
| 1.1.3 | Search + filter + tabs (All / Events) | UI updates; no crash | ☐ |

### 1.2 Add Other Award

| # | Steps | Expected | Pass |
|---|--------|----------|------|
| 1.2.1 | **Add Credentials** → **Other Awards** | Modal opens | ☐ |
| 1.2.2 | Complete required fields + issue date + event | Submit succeeds | ☐ |
| 1.2.3 | Refresh page | New credential still visible | ☐ |

### 1.3 Edit, visibility, delete

| # | Steps | Expected | Pass |
|---|--------|----------|------|
| 1.3.1 | Open credential detail | Detail dialog loads | ☐ |
| 1.3.2 | Toggle **Public / Private** on card or detail | Saves; persists after refresh | ☐ |
| 1.3.3 | Delete credential | Removed from list after refresh | ☐ |

### 1.4 Share rules

| # | Steps | Expected | Pass |
|---|--------|----------|------|
| 1.4.1 | **Public** credential → Share → copy link | Link includes `/app/credentials-cloud/credentials/` | ☐ |
| 1.4.2 | Open link in **incognito** | Viewer can see credential | ☐ |
| 1.4.3 | Set credential **Private** → copy share link → incognito | Blocked / private message (not full detail) | ☐ |
| 1.4.4 | Private credential: Share button disabled in detail | Cannot share from UI | ☐ |

### 1.5 Medalverse (Metaverse) create — must stay disabled

| # | Steps | Expected | Pass |
|---|--------|----------|------|
| 1.5.1 | **Add Credentials** menu | **Medalverse Credential** shows **Disabled** | ☐ |
| 1.5.2 | Cannot open Medalverse create modal from UI | No successful create path | ☐ |
| 1.5.3 | `POST /app/api/credentials` with `medalverseCode` (devtools) | `403` — creation blocked | ☐ |

### 1.6 Event view (if used)

| # | Steps | Expected | Pass |
|---|--------|----------|------|
| 1.6.1 | Open `.../credentials/{id}?view=event` | Event header + list; sidebar works | ☐ |
| 1.6.2 | Share on event page | Link copied feedback visible | ☐ |

---

## 2. Backend OFF (integration error UX)

| # | Steps | Expected | Pass |
|---|--------|----------|------|
| 2.1 | Stop backend; refresh credentials page | Center: **Server is offline** | ☐ |
| 2.2 | Same state | **Add Credentials** (top right) **disabled** | ☐ |
| 2.3 | Network: `GET /app/api/credentials` | Status **502**, not mock data | ☐ |
| 2.4 | Start backend; refresh | Normal list returns | ☐ |

---

## 3. UI states (Figma-aligned)

| # | State | Where to check | Pass |
|---|--------|----------------|------|
| 3.1 | **Empty** | `?empty=1` or no credentials | Empty illustration + CTAs | ☐ |
| 3.2 | **Skeleton / loading** | Slow network or hard refresh | Skeleton cards, no layout flash | ☐ |
| 3.3 | **Success** | Save credential / copy link | Toast or success modal | ☐ |
| 3.4 | **Error** | Validation in Other Awards modal | Inline errors / toast | ☐ |
| 3.5 | **Server offline** | Backend stopped | Message + disabled add (see §2) | ☐ |

---

## 4. Responsive (spot-check)

Test at approximate widths: **390px** (mobile), **768px** (tablet), **1280px** (desktop).

| # | Area | Expected | Pass |
|---|------|----------|------|
| 4.1 | Credentials header | Title + **Add Credentials** both visible | ☐ |
| 4.2 | Tabs (All / Events) | Single line or horizontal scroll; no broken wrap | ☐ |
| 4.3 | Search + filter row | Aligned; filter not shifted off-screen | ☐ |
| 4.4 | Mobile sidebar | Opens on tap; storage popover not clipped | ☐ |
| 4.5 | Modals (Other Awards, detail) | Fit viewport; scroll inside body | ☐ |
| 4.6 | Credential cards grid | Readable at all breakpoints | ☐ |

---

## 5. Regression / polish

| # | Check | Pass |
|---|--------|------|
| 5.1 | Plus icon on **Add Credentials** | ☐ |
| 5.2 | Modal width ~724px (not full viewport on desktop) | ☐ |
| 5.3 | Toasts visible above modals (update / link copied) | ☐ |
| 5.4 | No console hydration errors on credentials page | ☐ |
| 5.5 | `npm run build` in `frontend/` succeeds | ☐ |
| 5.6 | `make test` in `backend/` succeeds | ☐ |

---

## 6. Sign-off

| Field | Value |
|--------|--------|
| Tester | |
| Date | |
| Environment | Local / Staging / Production |
| Frontend commit | |
| Backend commit | |
| All §1–§5 critical items pass? | Yes / No |

**Notes / known issues:**

---

## Quick reference — demo script (~5 min)

1. Backend ON → show credentials list → add Other Award → refresh → still there.  
2. Toggle public/private → refresh → persisted.  
3. Public share → incognito → works.  
4. Private → incognito → blocked.  
5. Show Medalverse option disabled.  
6. Stop backend → **Server is offline** + disabled Add button → start backend → works again.
