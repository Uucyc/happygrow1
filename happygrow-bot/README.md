# 🌿 HappyGrow — Telegram farming sim bot

A cozy, funny farming RPG that lives entirely in Telegram: plant, water, over-fertilize,
apologize to the soil, and maybe slip behind the night stall.

> HappyGrow is a fictional farming simulation. All crops, strains, markets, and locations
> are imaginary. No real-world cultivation, drug use, or illegal activity is encouraged or explained.

## What works today (Sprints 1–3)

- 🌱 Plant / 💧 water / 🧪 fertilize / 🧺 harvest with the locked rules:
  - first watering = big boost (+35%), second = small (+12%), third+ = overwatered penalty
  - never watered = skinny harvest (×0.6)
  - fertilizer: +22%/dose, dose 2 risks burn (35%), dose 3 is a guaranteed campfire
- 🏪 Day market (flat prices for now) and 🌙 night stall with heat & comedic confiscation
- 💾 SQLite via aiosqlite (`users`, `plots`, `inv` tables)
- Reply-keyboard main menu + inline buttons for every plot action
- No energy system (locked decision — timers and risk do the engagement work)

## Run it locally

```bash
cd happygrow-bot
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env                                # paste your @BotFather token
python main.py
```

Then open Telegram and send `/start` to your bot.

## Next steps (the actual roadmap)

1. **Play the web prototype** (the `dist/` build of the sibling project) and sanity-check the feel.
2. **S2:** market price wobble + plot unlocks + XP levels + Town Ledger quests (port prototype logic 1:1).
3. **S3 polish:** reputation tiers feeding prices/heat, exactly as prototyped.
4. **S4:** seasons (scheduler job, 1 message per flip), daily weather, the coop (idle eggs),
   processing shed. The aiogram scheduler handles season/weather/egg clutches — no polling loops.
5. **Deploy:** Oracle Cloud Always-Free VM (Ubuntu, systemd unit, `python main.py`). SQLite is fine
   until real player counts appear; then PostgreSQL + asyncpg.

## Structure

```
happygrow-bot/
├── main.py            # bot + handlers + SQLite schema (single file for S1)
├── requirements.txt
├── .env.example
├── .gitignore
└── README.md
```

When S2 starts, split into `db.py`, `game.py` (rules), `handlers/` — the prototype's
`src/game/engine.ts` is the executable spec for every number.
