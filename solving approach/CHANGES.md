# What I changed in this build

A summary of the work done on top of the Decodify starter. The full submission
gate (`npm run check`) stays **green** after every change: identity preserved,
no hardcoded keys, **4 levels valid**, TypeScript clean, **54 unit tests pass**,
production build succeeds.

## 1. "Fix all bugs" — baseline verified
The starter was **not actually failing** ("buggy / minimal" is the hackathon's
framing). I ran `npm run check` first: identity ✓, secret scan ✓, level
validation ✓, typecheck ✓, 25 tests ✓, build ✓. No failing tests or type errors
to fix. I kept the gate green through every edit below and confirmed **zero
console errors** at runtime (title, gameplay, and inside the Docker container).

## 2. AI integration — dynamic NPC dialogue (fallback-ready)
- **New file `src/ai/dialogue.ts`** — `requestNpcDialogue(scene)` asks the model
  (via the existing `src/ai/client.ts` `askLines`) to rewrite each NPC's lines
  for the current level, passing the level name + theme as context.
- **Wired into `src/scenes/GameScene.ts`** — one call after the level builds.
- **Fallback-ready (the key requirement):** with no `.env.local` key, `askLines`
  returns `null` and the authored JSON lines stay. The request is never awaited
  in the game loop, and the callback re-checks `npc.active`/scene so a late reply
  after a restart is discarded. Verified: no console errors with no key.
- To go live later, fill `.env.local` (dev) or uncomment the nginx `/llm` proxy
  (prod) — see `DEPLOY.md`. The "Keeper" NPC in level 1-2 demonstrates it.

## 3. Signature hero ability — "Decode Burst" (UX/gameplay)
- **`src/content/player.ts`** now returns a `DecoderHero` subclass of `Player`,
  using the engine's documented `tryAirJump()` hook (no base-controller or input
  changes). One mid-air jump press pops the hero up **and** dashes forward in the
  facing direction, with a teal particle puff (`GameScene.burstAt`, a small new
  public helper). Landing refills it. Gives the character a trait beyond vanilla.

## 4. Deployment — Docker, tested end-to-end
- **`Dockerfile`** (2-stage: `node:22-alpine` build → `nginx:1.27-alpine` serve),
  **`nginx.conf`** (gzip, asset caching, SPA fallback, optional AI proxy block),
  **`docker-compose.yml`**, **`.dockerignore`**.
- I **built the image (~75 MB) and ran the container locally**, then confirmed:
  `/` returns **200**, the `<title>` is still **Decodify…**, the JS asset loads,
  and the game boots and plays in the browser from the container with no errors.
- Step-by-step VPS instructions (build-on-server, ship-image, HTTPS via Caddy,
  enabling AI in prod) are in **`DEPLOY.md`**.

## Files touched
```
new:   src/ai/dialogue.ts
new:   Dockerfile  nginx.conf  docker-compose.yml  .dockerignore
new:   solving approach/DEPLOY.md  solving approach/CHANGES.md
edit:  src/scenes/GameScene.ts     (import + call requestNpcDialogue; public burstAt)
edit:  src/content/player.ts        (DecoderHero air-dash via tryAirJump)
edit:  README.md                    (Docker deploy section)
```

## 5. UI / UX overhaul — readability fixed, consistent design system
The reported problem was light text on the bright sky (white-on-light, unreadable).
- **New `src/config/ui.ts`** — one design system: a contrast-checked palette
  (`UI` numbers, `TXT` hex strings) plus `panel()` (rounded translucent surface)
  and `scrim()` (full-screen dark wash) helpers. Change colours in one place.
- **Title & Level Select** now put every text block on a dark panel/scrim, so
  nothing washes out against the sky. Verified in-browser.
- **Rounded, high-contrast `Button`** (teal primary with dark-ink text, slate
  secondary, hover lift). **Rounded level cards** with a gold selected border +
  lift, teal `▶ PLAY` / red `🔒 LOCKED` badges.
- **HUD** got a stronger bar + gold hairline; **Pause/Result** aligned to the
  palette with rounded cards.
- **Real bug fixed:** Pause buttons were drawn *behind* the dark overlay (depth
  199 vs 0) and came out dimmed/unclickable-looking — now given overlay depth.
- Rule going forward: text always sits on a dark surface; no white-on-white.

## 6. More AI — adaptive "Coach" hints (offline-first) + OpenAI support
- **New `src/ai/hints.ts`** — after a player dies ≥2 times on a level, a concrete
  tip appears immediately (canned, always works); if an AI key is set it upgrades
  to a tailored one-line "Coach: …" tip. Death count tracked per level in
  `GameState` (survives restarts). Guarded against late replies / wrong level.
- **`.env.example`** now documents using **OpenAI directly** (base URL, key,
  model, proxy) with a clear note that a `VITE_`-prefixed key is public — fine
  for dev, use the nginx proxy for production.

## 7. More tests (now 40, was 25)
- **`tests/unit/gameState.test.ts`** (6) — lives floor at 0, coins/score math,
  per-level vs run totals, death tracking across restarts, `startRun` clears it.
- **`tests/unit/aiClient.test.ts`** (9) — happy path for `ask`/`askLines`/`askJson`
  (incl. ``` fence stripping + guard validation) and the fallback-ready contract:
  every failure (non-ok, offline, empty, bad JSON, failed guard) returns `null`
  and never throws. This is what guarantees the game can't be broken by AI.

## 8. Logic review (game scenarios)
Read `GameState`, `Enemy`, `Walker`, `Coin`, `Spring`, `Player`, `GameScene`.
Confirmed correct: stomp detection (downward velocity + feet-above-top),
hurt→invuln (no double life-loss), spring cooldown (no re-trigger), walker
ledge/wall turn, fall-death threshold, platform-rider carry. No logic bugs
found to fix; added the GameState tests above as regression cover.

## 9. Original content — custom enemy, 2 new levels, a new theme (R3 + R4)
- **New custom enemy `src/entities/enemies/Glitchling.ts`** — a gravity-defying
  "decode sentinel". Unlike the ground-bound `Walker`, it ignores gravity,
  patrols a fixed horizontal arc around its spawn, and rides a sine wave up and
  down, so it guards open gaps and mid-air coin routes. Worth **150** (vs the
  Walker's 100) since reaching it is the hard part; still stompable from above.
  Its own 2-frame procedural sprite (teal/violet hover drone) lives in
  `textures.ts`, animation in `animations.ts`, registered as `enemy.glitchling`
  in `src/content/index.ts`.
- **Two new levels** (`src/levels/world1/1-3.json`, `1-4.json`), added to
  `worlds.ts`:
  - **1-3 "Night Circuits"** (new `night` theme) — introduces the Glitchling,
    with moving platforms, a spring, and layered coin routes.
  - **1-4 "Burst Canyon"** — a wide-gap level built around chaining the Decode
    Burst, four Glitchlings guarding the pits, and a spike gauntlet.
  Both built with a generator so every row is exactly the right width; all
  **4 levels pass `npm run validate`** with zero warnings.
- **New `night` theme** in `theme.ts` / `types.ts` — a cool low-light palette
  that makes the Glitchling and Decode Burst glow pop (challenge 7).

## 10. Audio — synth SFX, zero asset files (Craft)
- **New `src/core/sfx.ts`** — all sound is generated live with the Web Audio API
  (oscillator envelopes): jump, Decode-Burst dash, coin, stomp, spring, hurt,
  death, and a level-clear arpeggio. No files to download or license.
- **Offline-safe by design:** a no-op in Node (unit tests) and it never throws,
  so audio can never break gameplay. **Mute toggles with `M`** and persists.
- Wired at the event sites (`Player` jump/spring, `DecoderHero` dash,
  `GameScene` coin/stomp/hurt/death/goal).

## 11. More tests (now 48, was 40)
- **`tests/unit/worlds.test.ts`** (5) — ≥4 levels ship, every bundled level is
  structurally valid, ids are unique, 1-3/1-4 actually use `enemy.glitchling`,
  and levels link in order.
- **`tests/unit/sfx.test.ts`** (3) — mute is a clean boolean switch, and every
  `playSfx` call is a safe no-op with no Web Audio present.

## 12. Arcade juice + depth pass (Fun / Creativity / Technical)
- **Stomp combo multiplier** (`GameState.bumpCombo`) — chaining stomps inside a
  1.6s window stacks x2, x3… onto the score, with a gold "COMBO xN" popup. Resets
  on death and on entering a level.
- **Floating score popups** (`GameScene.popText`) — every coin, shard, and stomp
  now throws a rising "+N" number for instant feedback.
- **Data Shard** (`src/entities/DataShard.ts`) — a premium collectible (faceted
  violet crystal, worth 250) placed off the main path to reward exploration and
  the Decode Burst. Own group + overlap, sparkle collect, `shard` synth sound,
  and a **HUD counter**. At least one in every level.
- **Second custom enemy — Seeker** (`src/entities/enemies/Seeker.ts`) — a ground
  hunter that patrols until it sees the hero, then charges at ~2× speed (glowing
  gold while locked on). Respects ledges, so a gap beats it. Its own red
  procedural sprite + `seeker-walk` animation; registered as `enemy.seeker`.
- **Decode Burst afterimage** (`GameScene.spawnGhost`) — the dash now leaves a
  fading teal ghost of the hero, giving the signature move real presence.
- **Level Select carousel + draggable slider** — the level row now slides so any
  number of levels fits without crowding (focused card centre-stage, neighbours
  scaled/dimmed, ‹ › arrows, a scrubbable slider).
- **+6 tests** (`combo.test.ts`, extended `worlds.test.ts`) — combo windowing,
  shard economy, and that every level ships a shard / the new enemies. **54 total.**

## What's left for the full entry
- A live AI key (done — `.env.local`) and the **2–5 min demo video (R7)** — the
  one deliverable only you can record.
