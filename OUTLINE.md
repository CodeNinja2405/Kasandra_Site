# Kasandra private test site: outline for the builder (3 Nov 2026)

Owner: Ishaakh (Unbroken Stuios). Audience: the developer or assistant building and deploying the site. The site is a private test bench for one user. No accounts, no payments, no public access.

## 1. What Kasandra is

Kasandra turns one prompt (or one uploaded picture) into a consistent, layered, animatable 2D character. The output is not a flat picture: body, costume and props as separate owned layers, named parts, a skeleton, editable SVG, rig JSON and animation data. The mp4 is only a render.

Stage order is fixed and every later product is built on the frozen character from stage 0:

| Stage | Product | Output files | Status 3 Nov 2026 |
|---|---|---|---|
| 0 | Character picture from a prompt (chibi, owner's GPT style) | 1024 x 1280 PNG on white | **Available.** Owner-approved once (red fox waving, 2 Nov). 170 s per picture. Styles: chibi (style references for red fox, panda, bunny); anime (separate drawer, picture quality good, not wired to this route) |
| 0 | Transparent cut-out of that picture | RGBA PNG, soft edge, no halo | **Available** (rim unblend fix, 2 Nov) |
| 1 | Turnaround sheet (front, three-quarter, side, back, one character) + character card JSON | PNG sheet + per-view PNGs + card JSON | **In progress.** Works (panda passed its gates 31 Oct) but 19 min and $0.80, arms drawn down, style check pending |
| 1 | Parts sheet: every part drawn whole, exploded in place, transparent | one PNG per part | **In progress.** Six training rounds, round 3 best; open defects: open cup tops at joints, visible outlines, invented tails, parts short at joint ends. Method paused; next is new training data |
| 2 | Layers: named part PNGs, one owner per pixel, stacked = picture | part PNGs + ownership map + rig JSON | **In progress.** From an uploaded picture: her reader scores 0.913 panda, 0.836 fox on the owner's bench; rigid joint test passes. From a prompt: fox stack 0.914 vs its own picture, but the 2 Nov fox failed full-size review (head floats, legs hang) |
| 2b | Readiness: hidden surfaces, range fills, swap parts | extra part PNGs + swap table | **In progress.** Fox hidden surfaces partly drawn |
| 3 | Motion: walk, wave, idle (one bone system for every motion) | frame PNGs, RGBA frames, WebM with alpha, mp4 render, animation JSON | **In progress.** Bunny walk (16 Oct) and shiba wave (2 Nov) exist; nothing approved on the fox yet |
| 3 | Artist export: layered SVG with named nested groups (no raster), rig JSON, Spine-style skeleton JSON | character.svg, rig.json, spine.json | **Built**, waits for a rig that passes |
| 4 | Costume, props (grip library), inner layers | layers on top of the frozen body | **Planned**, not started |
| 5 | Background (parallax layers) and lighting (2D shading, ground shadow) | layered scene PNGs | **Demo code only** (7 Oct), not in the chain |
| 6 | Lottie, Rive, game exporters | | **Vision only**, nothing built |

Counts: available 2, built 1, in progress 5, demo 2, planned 3, vision 1.

The site shows exactly this. Only "Available" products get a working button. Everything else is a section with its status text and a sample image where one exists.

## 2. Constraints

- One user. Private. Cloudflare free tier only. Phone-first layout.
- Money: every generation call costs real money (about $0.03 to $0.15 per picture depending on the provider). A weekly spend cap enforced server side, default $10, refuse past it.
- The provider (fal.ai or RunPod serverless) is not decided. The site must not care: one server function calls the provider, nothing else touches it.
- Secrets (provider key, LoRA URL) live as Worker secrets, never in the page.
- Every picture is stored with its request JSON (prompt, seed, steps, LoRA URL). This is the owner's proof that the drawing weights were applied.
- Nothing is deleted. Gallery keeps every result, failed ones too.

## 3. Stack

- Cloudflare Pages: static HTML, CSS, vanilla JS. No framework.
- Pages Functions (Workers) for the API.
- R2 bucket `kasandra-out`: generated images, receipts, style heads.
- KV namespace `KASANDRA_JOBS`: job records and the weekly spend counter.
- Cloudflare Access (Zero Trust, free): email one-time PIN, policy = owner's email only, on the whole site.
- Custom domain optional.

## 4. Pages

1. **Generate** (home). Fields: prompt (text), species (text, letters and spaces), style reference (dropdown: red fox, panda, bunny, none), seed (number, default random), count (1 to 4). Button "Draw". Progress line with elapsed seconds. Result: picture, "Download PNG", "Download transparent PNG" (second call to the cut-out function), the receipt line under it ("weights: <LoRA file name>, seed N, steps 28").
2. **Gallery**. Every job, newest first: thumbnail, prompt, species, cost, status (done, failed), receipt link. Tap opens full size.
3. **Pipeline**. The table from section 1, rendered. Sample images for stage 1 to 3 from the repo (owner supplies). No buttons.
4. **Spend**. This week's total vs cap, per-job list. Cap value shown, changed only by editing the Worker secret.

## 5. API (Pages Functions)

- `POST /api/generate` body `{prompt, species, style, seed, count}`. Checks the cap, writes a job (status `running`), calls the provider once per picture, stores each PNG and its request JSON in R2, updates the job, returns `{job_id}`.
- `GET /api/jobs/:id` job record.
- `GET /api/jobs` list, newest first.
- `GET /api/image/:key` streams from R2 (behind Access).
- `POST /api/cutout` body `{key}`: transparent cut-out of a stored picture. Provider call or a small worker; same storage.

Provider call, the only part that changes when the provider is chosen. Inputs it must send:

- Image 1: blank white 1024 x 1280 PNG (stored once in R2).
- Image 2: the style head PNG for the chosen species (owner supplies three files; stored in R2 at setup). Omitted when style = none.
- Prompt = trigger + style text + user prompt + framing:
  - trigger: `kasandra house chibi style. `
  - style text (only with image 2): `Picture 1 is a blank white canvas. Picture 2 is a style reference only: the head of a different character drawn in the exact art style wanted. Take from picture 2 only the art style: outline colour and line weight, soft cel shading, eye and face style, plain white background. Do not copy its character, species, markings or colours. Draw onto picture 1: `
  - user prompt, for example `a red fox, chibi style, standing and waving one paw up in greeting`
  - framing: ` One character only, full body from head to feet, front view, centred, the whole figure inside the canvas with a white margin, plain pure white background, no shadow, no text.`
- Negative prompt: `several characters, turnaround, multiple views, sheet, text, shadow, cropped`
- Steps 28, guidance 4.0, size 1024 x 1280, output png, seed as given.
- LoRA: `{path: LORA_URL (secret), scale: 1.0}`.

Receipt JSON stored next to each picture: the full request minus secrets, provider name, provider job id, time taken, cost.

## 6. Deployment steps

1. `wrangler pages project create kasandra-test`.
2. Create R2 bucket `kasandra-out` and KV namespace `KASANDRA_JOBS`; bind both in `wrangler.toml`.
3. Secrets: `PROVIDER_KEY`, `LORA_URL`, `WEEKLY_CAP_USD`.
4. Upload `blank_1024x1280.png` and the three style head PNGs to R2 under `assets/`.
5. Cloudflare Zero Trust: Access application on the Pages domain, policy allow = owner's email, login = one-time PIN.
6. Deploy. Open on the phone, log in, run the acceptance test.

## 7. Acceptance test

- Log in by email PIN on the phone.
- Prompt `a red fox, chibi style, standing and waving one paw up in greeting`, species `red fox`, style `red fox`, count 1.
- A picture arrives in under 90 s (provider dependent), downloads as PNG, the transparent PNG has no light halo on a dark background.
- Gallery shows the job with cost and a receipt that names the LoRA file and seed.
- Spend page shows the total; setting the cap below the total makes the next Draw refuse.

## 8. Out of scope

Accounts, payments, public access, queues, building the provider's GPU side, any stage 1 to 3 button. Those come when the owner approves each product.
