# Decodify: Decode December Online Preliminary Starter

A 2D Phaser 3 + TypeScript platformer built for the **Decode December: Online Preliminary Hackathon**.

> **[Play the live demo](http://165.99.219.251:8020/)**
>
> **Team:** Psyco | **Game:** Decodify

## Game summary

Guide a hero through four platforming levels, collecting coins and Data Shards while navigating enemies, hazards, springs, and moving platforms. Use the mid-air **Decode Burst** to dash across gaps and reach each goal. NPC dialogue and optional AI-powered coaching offer guidance, with an offline fallback so the game remains playable without an AI service.

## Contents

- [Play and controls](#play-and-controls)
- [Run locally](#run-locally)
- [Game highlights](#game-highlights)
- [Hackathon submission](#hackathon-submission)
- [Developer guide](#developer-guide)
- [Scripts](#scripts)
- [Deployment](#deployment)

## Play and controls

The [live Decodify demo](http://165.99.219.251:8020/) is ready to play. Touch devices show on-screen controls automatically.

| Action | Keys |
| :--- | :--- |
| Move | `A` / `D` or Left / Right |
| Jump; tap again mid-air to use Decode Burst | `Space`, `W`, `Z`, or Up |
| Pause | `Esc` or `P` |
| Restart level | `R` |
| Mute / unmute sound | `M` |
| Unlock all levels in Level Select | `U` |
| Quick-play a level in Level Select | `1`-`9` |
| Open the tuning panel | `~` (backtick) |
| Erase saved progress | Press `R` twice on the title screen |

## Run locally

Install **Node.js 22.12+ LTS**, then run:

```bash
npm install
npm run dev
```

Open the URL printed by Vite, press Enter twice, and play. In Windows PowerShell, if `npm` is blocked by the script execution policy, use `npm.cmd` or run the commands from Command Prompt or Git Bash.

## Game highlights

- Four levels, including **1-3 "Night Circuits"** and **1-4 "Burst Canyon"**.
- The mid-air **Decode Burst** move for a jump and directional dash.
- A custom **Glitchling** hover enemy, a night theme, and synthesized sound effects.
- Three lives, coins, Data Shards, stompable enemies, springs, and moving platforms.
- NPC dialogue and optional AI-powered dialogue and adaptive Coach hints, with an offline fallback.
- A high-contrast interface, live physics tuning panel, and level validator.

See [`solving approach/CHANGES.md`](solving%20approach/CHANGES.md) for the full implementation summary.

## Hackathon submission

- **Time and cutoff:** 5 hours; the top 50 teams qualify for the Onsite Final.
- **AI coding assistants:** Cursor, Copilot, Claude, Codex, and similar tools are allowed. Test and understand every change you submit.
- **Originality:** Copying tutorial examples from [docs/CHALLENGES.md](docs/CHALLENGES.md) (`Bouncer`, `Gem`, `npc.keeper`) unchanged only meets the minimum `R3`/`R4` baseline. High Creativity scores require original mechanics, enemies, level design, or visual identity.
- **Deliverables:** Your GitHub repository or project folder, a **2-5 minute demo or explanatory video** showing your changes and gameplay, and a short change summary in the README. If implementing the AI track, include offline AI proof; a live URL is optional.

### Scoring

| Criterion | Weight | What judges look for |
| :--- | :---: | :--- |
| Gameplay and Fun | 30% | Playable, readable, fair progression, enjoyable for a first-time player |
| Technical Execution | 25% | Clean data-driven code, zero console errors, passes `npm run check` |
| Creativity and Identity | 25% | Original mechanics, enemies, level ideas, art, or theme |
| Craft and Polish | 20% | Controls, visual readability, juice, feedback, audio |
| AI Integration (optional bonus) | Up to +15% | Runtime AI feature with graceful offline fallback |

A strong non-AI game competes at the full 100% weight. If AI is enabled, the game must still boot and finish with the AI gateway switched off.

## Developer guide

### Keep the game name

Keep the game named **Decodify** across the title screen, browser tab (`index.html`), README heading, and `package.json`. Customize the levels, hero, story, mechanics, art, and audio without changing the name; this lets judging compare every team against the same baseline.

### Included tools and content

- **Levels:** "1-1 First Steps", "1-2 The Toolkit", and two additional levels; `_template.json` is available for creating more.
- **Art:** Procedural canvas art in `src/core/textures.ts` and ready-to-load PNG examples in `public/assets/`.
- **Physics tuning:** Press `~` during play to adjust gravity, jump height, and acceleration.
- **Level validator:** `npm run validate` checks ragged maps, unknown legend characters, spawns inside walls, and missing goals.
- **Tests:** Vitest unit tests and Playwright end-to-end tests are in `tests/`.
- **Optional AI:** `src/ai/client.ts` provides `ask`, `askJson`, and `askLines` with a 25-second timeout. It uses Vite's `/llm` development proxy for FreeLLMAPI or an OpenAI-compatible `/v1` endpoint. Read [docs/AI.md](docs/AI.md) before enabling it.

### Project map

```text
src/
  main.ts                 Phaser config and scene list
  types.ts                shared, Phaser-free data types
  ai/                     optional AI client and features
  config/                 game size, depth, physics tuning, themes
  core/                   event bus, entity registry, art, animations
  content/                hero spec and custom entity registrations
  data/legend.ts          map character -> tile kind rules
  entities/               Player, Enemy, Walker, Coin, Npc, Goal, MovingPlatform
  levels/                 worlds.ts and world1/*.json
  scenes/                 Boot, Title, LevelSelect, Game, HUD, Pause, Result
  systems/                input, save, run state, level builder
  ui/                     Button, TuningPanel, TouchControls
  utils/                  math and level validation
public/
  assets/                 custom character PNGs
  audio/                  optional sound files (Challenge 11)
scripts/
  validate-levels.ts      level JSON validator
  verify-submission.ts    one-command pre-submission check
docs/                     challenges, characters, AI, extension guides, formats
```

### Common tasks

| I want to... | Do this |
| :--- | :--- |
| Draw a character | Put art in `public/assets/`, load it in `PreloadScene`, and point a texture key at it |
| Change the hero's look | Draw a 256x32 sheet and point `PLAYER_SPEC.texture` at it |
| Change how the hero moves | Subclass `Player` and return it from `createPlayer` |
| Add an NPC | Add `"type": "npc.keeper"` in level JSON, or register a type in `src/content/index.ts` |
| Add an enemy | Copy `Walker`, change `tick()`, and register it in `src/content/index.ts` |
| Add a level | Copy `_template.json`, import it, and add it in `src/levels/worlds.ts` |
| Tune physics | Adjust values with `~`, then copy them into `src/config/physics.ts` |
| Add sound | Follow [Challenge 11](docs/CHALLENGES.md#challenge-11--give-it-a-voice) |
| Add runtime AI | Follow [docs/AI.md](docs/AI.md) |

## Scripts

Run **`npm run check`** before submitting. It verifies the Decodify identity, scans `src/` for hardcoded API keys, and runs level validation, type checking, tests, and a production build.

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Start Vite with hot reload |
| `npm run check` | Run identity check, secret scan, validation, typecheck, tests, and build |
| `npm run build` | Type-check and build static files into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm test` | Run Vitest unit tests |
| `npm run test:e2e` | Run Playwright smoke tests (`npx playwright install chromium` once) |
| `npm run validate` | Validate every level JSON |
| `npm run format` | Run Prettier across the project |

## Deployment

Vite is configured with `base: './'`, so `dist/` can be hosted on Vercel, Netlify, or GitHub Pages. Never commit `.env.local` or put real provider keys in `VITE_` variables.

### Docker or self-hosted VPS

The repository includes a two-stage Docker setup (Vite build to nginx), `nginx.conf` (gzip, asset caching, SPA fallback, and an optional AI proxy), and `docker-compose.yml`.

```bash
docker compose up -d --build
```

Then browse to `http://<host>:8080`. See [`solving approach/DEPLOY.md`](solving%20approach/DEPLOY.md) for VPS build and shipping options, HTTPS with Caddy, and production AI configuration. Decodify runs without an AI key; the AI features fall back gracefully.

## Notes for organizers and judges

Read [docs/Decodify_Problem_Statement.pdf](docs/Decodify_Problem_Statement.pdf) and [docs/CHALLENGES.md](docs/CHALLENGES.md) before kickoff. In Level Select, press **`U`** to unlock every level and reach custom levels quickly.
