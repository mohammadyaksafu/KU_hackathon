# Decodify — My Solving Approach

> My plan for the **Decode December: Online Preliminary Hackathon** (5 hours, Phaser 3 + TypeScript + Vite). Goal: turn the 2-level starter into an original, polished game that passes `npm run check` and competes at the full 100% weight, with AI as an optional +15% stretch.

---

## 1. Read of the problem

The judges score **100% base + up to 15% AI bonus**:

| Criterion | Weight | What wins it |
| :--- | :---: | :--- |
| Gameplay & Fun | 30% | Responsive controls, fair pacing, a clear difficulty curve |
| Technical Execution | 25% | Clean data-driven code, zero console errors, green `npm run check` |
| Creativity & Identity | 25% | **Original** mechanics/enemies/levels — not the `Bouncer`/`Gem` samples |
| Craft & Polish | 20% | Juice, audio, readable UI, a clean demo video + README |
| AI Integration | +15% | A runtime AI feature with a **working offline fallback** |

**Core deliverables (R1–R7)** I must hit no matter what:
- **R1** Keep the name **Decodify** in Title, `index.html`, `README.md`, `package.json`.
- **R2** Boots clean, plays end-to-end, zero crashes.
- **R3** ≥ 2 new/substantially-reworked levels.
- **R4** ≥ 1 custom entity / hazard / mechanic (original, not copied).
- **R5** Polish: feel, sound, clarity, HUD feedback.
- **R6** README summary of what changed + asset credits + offline-AI note.
- **R7** Clean repo passing `npm run check` + a 2–5 min demo video.

**Strategic decision:** A strong non-AI game scores full 100%. I treat AI (Track E) as a *last* stretch goal — only if the base game is already solid and the check gate is green. Never risk R2/R7 for the bonus.

---

## 2. Track choice

The brief offers five build tracks (A–E). I pick **two complementary tracks** instead of spreading thin:

- **Primary → Track B (Custom Entities & Mechanics)** — this is where the 25% Creativity score and R4 live. One *original* mechanic is the backbone of our identity.
- **Secondary → Track A (Level Design)** — needed anyway for R3, and good levels showcase the new mechanic. The two reinforce each other.
- **Polish pass → Track C (Juice & Audio)** — folded into the final build hours for the 20% Craft score.
- **Only if time remains → Track E (AI)** — the +15% stretch.

Rationale: Mechanics + Levels is the highest-leverage pair. A novel mechanic *plus* levels built around it reads as a cohesive, intentional game — exactly what the Creativity & Identity rubric rewards.

---

## 3. How the engine works (so I extend it, not fight it)

The starter is **fully data-driven**. I confirmed the pipeline by reading the code:

```
level JSON  ──►  legend (chars → tile kind)   ──►  tilemap (solid/oneway/spike/spring)
   │
   └── "objects": [{type, x, y, ...}]  ──►  registerEntity(type, factory)  ──►  new Entity(...)
```

Key seams I will use (all real, verified in the repo):

| I want to… | Touch this | Pattern |
| :--- | :--- | :--- |
| Add a level | `src/levels/world1/*.json` + `src/levels/worlds.ts` | copy `_template.json`, import it, push into a world's `levels[]` |
| Add an enemy | `src/entities/enemies/` + `src/content/index.ts` | copy `Walker.ts`, change `tick()`, then `registerEntity('enemy.x', …)` |
| Add a collectible/hazard | `src/entities/` + `src/content/index.ts` | new class, register a `type` string |
| Different hero movement | subclass `Player` in `src/content/player.ts`, return from `createPlayer` | override `update()` / `tryAirJump()` — no engine edit |
| New pickup (bonus points) | subclass `Coin` + register | `Coin` auto-joins `scene.groups.coins`; add `bonusScore` (Challenge 6) |
| New theme (recolor a world) | `ThemeName` in `src/types.ts` + `THEMES` in `src/config/theme.ts` | 5 colors (sky/hillFar/hillNear/cloud/accent); levels set `"theme"` |
| Add a world | `WORLDS` array in `src/levels/worlds.ts` | Level Select lays out worlds automatically |
| Tune feel | live via `~` panel, then bake into `TUNING` in `src/config/physics.ts` | 15 knobs; add new ones to `TUNING` + `TUNING_META` and the panel picks them up |
| Hero / NPC / enemy art | PNG in `public/assets/`, preload in `BootScene`→`PreloadScene`, point a texture key | hero = 256×32 (8 frames); NPC = 32×32; enemy strip e.g. 64×32 |
| AI (bonus) | `src/ai/client.ts` (`ask`/`askJson`/`askLines`, ~25s timeout, returns `null` on any failure) | Vite `/llm` proxy → OpenAI-compatible `/v1`; `.env.local` only |

**The golden rule:** every object in a level is created by a factory registered in `src/content/index.ts`. `"type": "coin"` in JSON → the coin factory → `new Coin(...)`. New content = one class + one `registerEntity` line + JSON that references the `type`. I never hand-wire objects in scenes.

**Head start the docs give us (verified in `docs/`):**
- `public/assets/` already ships **loadable demo sprites** — `demo-hero.png` (256×32, 8 frames), `demo-npc.png` (32×32), `demo-enemy.png` (64×32). Great for proving the art pipeline in 30s before drawing our own.
- `docs/CHALLENGES.md` is a 12-step ladder (1–6 = baseline in 2–3h, 7–11 = cast/themes/audio, 12 = AI). I use these to *learn the seams*, then diverge for originality.
- Enemy base `src/entities/Enemy.ts` gives `tick(time,delta)`, `kill()` squash anim, `points`, `alive` for free — a new enemy is a `tick()` + one registration line. **The #1 gotcha:** the constructor must call `scene.groups.enemies.add(this)` or the enemy falls through the floor.
- `Player` exposes a `tryAirJump()` hook *designed* for double-jump/dash without touching the base controller.
- Runtime levels: `validateLevel()` → `registerLevel()` → `scene.start('Game', { levelId })`. Same validator as `npm run validate`.

**Guardrails from the rules page:**
- Do **not** rename away from Decodify or remove the `U` unlock-all judge shortcut (`src/scenes/LevelSelectScene.ts`).
- Do **not** hardcode API keys in `src/`, and never commit `.env.local` or `node_modules`. Anything `VITE_`-prefixed is **public** by design.
- Copying `Bouncer`/`Gem`/`npc.keeper` (and the demo art) unchanged only meets the R3/R4 *minimum* — our entity/art must be original to score Creativity.
- Base game ships **silent on purpose**; audio (Challenge 11) must degrade so the game still boots with every file in `public/audio/` deleted.

---

## 4. The identity — our original mechanic

To score Creativity (25%) I need one memorable, original idea that is also *cheap to build* on this engine. Candidate design (fits "Decodify"/"decode" theme):

Two candidates, ranked by **build cost vs. the engine's real seams** (now that I've read the docs):

**Preferred — "Decoder Dash" (player ability).** Subclass `Player` in `src/content/player.ts` and override `tryAirJump()` to perform a horizontal **dash** (burst of `setVelocityX`, brief cooldown refilled on landing). The docs explicitly offer `tryAirJump()` and `createPlayer()` as the no-engine-edit seam for exactly this.
- *Why preferred:* it's a **small, low-risk change in one file**, gives the hero a signature trait "you'd mention in a pitch" (Challenge 10's bar), and every level can be designed around dash gaps. No new tile kind, no builder changes, no collision surgery.
- *Identity tie-in:* name/flavour it around "decode" — the dash "cuts through" a glitch.

**Stretch — "Phase Shift" (new tile kind).** A key toggles *Solid*/*Glitch*; glitch-platforms flip solidity with the player's state. This is more original but costs more: a new kind in `TILE_KINDS` (`src/data/legend.ts`) **plus** builder/collision changes in `src/systems/LevelManager.ts`/`GameScene` — the docs warn tile-kind work touches the loader. I only attempt this if Decoder Dash lands early and the build is green.

Either way, I pair the ability with **one custom enemy** (copy `Walker` → change `tick()`, e.g. a sentry that only moves when the player moves — "decode the rhythm") so R4 is satisfied by *original* content, not the `Bouncer` sample.

> Final pick locked in Hour 1 after beating 1-1/1-2 and feeling the physics in the `~` panel. If I add a tunable (e.g. `dashSpeed`), I register it in `TUNING` + `TUNING_META` so it's adjustable live.

---

## 5. The 5-hour timeline

Ship one small change in the browser early, then iterate in short, verifiable loops. Keep `npm run check` green at every milestone.

### Hour 0–1 · Play & Plan
- [ ] `npm install && npm run dev`, beat Level 1-1 and 1-2.
- [ ] Press `~`, feel the physics; read `docs/CHALLENGES.md` + `docs/EXTENDING.md` + `docs/LEVEL_FORMAT.md`.
- [ ] **First tiny edit shipped & seen in browser** (e.g. tweak a jump value, add one coin) to prove the loop works.
- [ ] Lock the mechanic and the visual identity (palette in `src/config/theme.ts`, hero look).

### Hour 1–3 · Build the mechanic + first new level
- [ ] Implement the custom entity/mechanic as a new class in `src/entities/…`.
- [ ] `registerEntity('…', …)` in `src/content/index.ts`.
- [ ] If it needs a tile, extend `TILE_KINDS` in `src/data/legend.ts` and the level builder.
- [ ] Build **new level #1** around the mechanic (copy `_template.json`, import in `worlds.ts`).
- [ ] `npm run validate` after every JSON edit; `npm run check` at the milestone.

### Hour 3–4 · Second level + difficulty curve + polish
- [ ] Build **new level #2** — harder, combining the mechanic with existing hazards (spikes/springs/moving platforms).
- [ ] Tune the curve: gentle intro room → teach → test → payoff.
- [ ] Track C polish: hitstop on stomp, particles on coin/goal, camera framing, HUD feedback, 2–3 synth SFX.
- [ ] Verify the `U` judge shortcut still unlocks every level.

### Hour 4 – 4:15 · (Optional) AI stretch — only if green
Pick **one** demo (the AI doc says do *not* do all three). Ranked by impact-per-minute:
- [ ] **Demo A — dynamic NPC dialogue (smallest, safest):** after `create()` builds the level, `void askLines(prompt-with-level-name+role).then(lines => { if (lines && npc.active) npc.setLines(lines); })`. Authored JSON lines stay as the fallback; never `await` in the loop; the `npc.active` guard handles mid-request restarts.
- [ ] **Demo B — generated level (highest impact):** `askJson<LevelDef>()` with a strict schema + one example, guard with `validateLevel(...).errors.length === 0`, then `registerLevel()` and start it behind a "Generate level" button with a seed. Retry once with the validator's errors appended, then fall back to a hand-authored level.
- [ ] Setup: `cp .env.example .env.local` (FreeLLMAPI on `:3001` or any OpenAI-compatible `/v1`); verify with `fetch('/llm/v1/models')` → 200. No key in git.
- [ ] **Prove the offline fallback on camera:** stop the endpoint, confirm the game still boots and finishes with authored content. The brief says this one minute is worth more than a flashy success case.

### Final 45 min · Freeze, document, record
- [ ] Feature freeze. Update `README.md` (R6): levels added, mechanics, new controls, asset credits, offline-AI behavior.
- [ ] Final `npm run check` → must exit `0`.
- [ ] Record the **2–5 min demo video** (structure below).
- [ ] Full playthrough in a fresh tab: jumps, checkpoints, `R` restart, pause.

---

## 6. Demo video plan (R7) — ~5 min

Following the brief's recommended structure:

| Time | Segment | Content |
| :--- | :--- | :--- |
| 0:00–2:00 | **Gameplay (40%)** | Play the new stages live; show the original mechanic, audio, UI |
| 2:00–3:30 | **Architecture (30%)** | Walk the new entity class + `registerEntity` + level JSON + a unit test |
| 3:30–4:30 | **AI & Offline (20%)** | *(if Track E)* show AI live, then disconnect the server to prove fallback |
| 4:30–5:00 | **Closing (10%)** | What makes the entry distinct; subtle things judges should check |

Captions or clear voiceover; accessible permissions on the share link.

---

## 7. Pre-submission checklist (Final 30 min gate)

- [ ] **Name intact:** "Decodify" on Title, tab, `package.json`, `README.md`.
- [ ] **`npm run check` exits 0** (`npm.cmd run check` on Windows PowerShell).
- [ ] **Full playthrough** Level 1 → final stage in a fresh tab; jumps/restart(`R`)/pause all work.
- [ ] **`U` on Level Select** unlocks every added level.
- [ ] **Clean repo:** no hardcoded keys in `src/`; `.env.local` and `node_modules` not committed.
- [ ] **Offline AI fallback** proven (if Track E used).
- [ ] **README updated:** levels, mechanics, controls, asset credits, offline-AI note.
- [ ] **Demo video** plays cleanly, audio/captions working.

---

## 8. Risk management

- **Scope creep** → two tracks only; the mechanic is cheap-by-design. Levels before AI, always.
- **Breaking the build** → `npm run check` green at every milestone, not just at the end. Commit after each green state.
- **AI gamble** → AI is additive and sandboxed behind `src/ai/client.ts`; the game must boot and finish with the endpoint off. If the fallback isn't bulletproof by the freeze, I ship without AI — full 100% is still winnable.
- **Windows gotcha** → use `npm.cmd` if PowerShell blocks `npm` scripts.
- **Originality** → never submit the unchanged `Bouncer`/`Gem`/`npc.keeper` samples as our mechanic; those are tutorials, not identity.

---

### One-line thesis
**Build one original, theme-cohesive mechanic, wrap two tight levels around it, polish the feel, keep the check gate green the whole way — and treat AI as a bonus I only reach for once the base game already wins.**

---

## Appendix — source material I read

| Source | What it gave this plan |
| :--- | :--- |
| `docs/Decodify_Problem_Statement.pdf` (13 pp) | R1–R7, the 100%+15% rubric, 5-hour workflow, demo-video structure, pre-submission gate |
| `docs/CHALLENGES.md` | The 12-challenge ladder; `Bouncer`/`Gem`/double-jump code patterns; the enemy-group gotcha; definition-of-done |
| `docs/EXTENDING.md` | The "smallest seam that does the job" table; `registerEntity` rules; `createPlayer` subclassing; pickups via new groups |
| `docs/LEVEL_FORMAT.md` | Level JSON schema, legend/tile kinds, object types & extra fields, validator rules, runtime levels |
| `docs/AI.md` | `ask`/`askJson`/`askLines` contract (null on failure), `/llm` proxy, Demos A/B/C, the failure-behavior table judges test |
| `docs/TUNING.md` | All 15 `TUNING` knobs + jump-height formula; `TUNING_META` for adding live tunables; 3 feel recipes |
| `docs/ASSETS.md` | Generated-texture keys in `TEX`; sprite sizes; `public/assets/` → `assets/…` URL rule; CC0 sources; license discipline |
| `docs/CHARACTERS.md` | Path A (draw in code) vs Path B (PNG); hero 8-frame contract; demo sprites; collision-box fixes; troubleshooting table |
| Code read | `1-1.json`, `legend.ts`, `content/index.ts`, `worlds.ts` — confirmed the JSON → registry → factory pipeline is real |

**The 12-challenge ladder (my map to the tracks):** 1 NPC(data) · 2 enemy · 3 level · 4 hero art · 5 jump tuning · 6 collectible · 7 theme · 8 double-jump · 9 "make it yours" · 10 full cast · 11 audio · 12 AI. My plan leans on **2, 3, 8, 10** for the mechanic+levels+identity core, **5, 7, 11** for polish, and **12** as the bonus.
