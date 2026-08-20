"""
HappyGrow — Telegram farming sim bot (Sprint 1–3 skeleton, runnable).

Run:  python main.py   (with BOT_TOKEN in .env — see README.md)
All crops, strains and markets are fictional. Comedy only, no real advice.
"""
import asyncio
import os
import random
import time

import aiosqlite
from aiogram import Bot, Dispatcher, F
from aiogram.filters import CommandStart
from aiogram.types import (
    CallbackQuery,
    InlineKeyboardButton,
    InlineKeyboardMarkup,
    KeyboardButton,
    Message,
    ReplyKeyboardMarkup,
)
from dotenv import load_dotenv

load_dotenv()
BOT_TOKEN = os.environ["BOT_TOKEN"]
DB = "happygrow.db"
PLOT_COUNT = 4  # S1: four plots. Expansion unlocks arrive in S2.

# Economy mirrors the playable brief exactly.
CROPS = {
    "carrot":    {"emoji": "🥕", "seed": 10, "price": 22,  "grow": 45,  "lvl": 1},
    "tomato":    {"emoji": "🍅", "seed": 24, "price": 50,  "grow": 80,  "lvl": 2},
    "sunflower": {"emoji": "🌻", "seed": 42, "price": 84,  "grow": 115, "lvl": 3},
    "giggle":    {"emoji": "🌿", "seed": 75, "price": 0,   "grow": 140, "lvl": 4, "night": 310},
}

MAIN_KB = ReplyKeyboardMarkup(
    keyboard=[
        [KeyboardButton(text="🌾 Farm"), KeyboardButton(text="🧺 Satchel")],
        [KeyboardButton(text="🏪 Market"), KeyboardButton(text="🌙 Night Stall")],
    ],
    resize_keyboard=True,
)

bot = Bot(token=BOT_TOKEN)
dp = Dispatcher()


# ---------------------------------------------------------------- database
async def init_db() -> None:
    async with aiosqlite.connect(DB) as db:
        await db.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                user_id  INTEGER PRIMARY KEY,
                coins    INTEGER DEFAULT 40,
                level    INTEGER DEFAULT 1,
                xp       INTEGER DEFAULT 0,
                heat     INTEGER DEFAULT 0,
                planted  INTEGER DEFAULT 0,
                watered  INTEGER DEFAULT 0,
                sold     INTEGER DEFAULT 0
            );
            CREATE TABLE IF NOT EXISTS plots (
                user_id    INTEGER,
                idx        INTEGER,
                unlocked   INTEGER DEFAULT 0,
                crop       TEXT,
                planted_at REAL,
                water      INTEGER DEFAULT 0,
                fert       INTEGER DEFAULT 0,
                burnt      INTEGER DEFAULT 0,
                PRIMARY KEY (user_id, idx)
            );
            CREATE TABLE IF NOT EXISTS inv (
                user_id INTEGER,
                crop    TEXT,
                qty     INTEGER DEFAULT 0,
                PRIMARY KEY (user_id, crop)
            );
            """
        )
        # first 2 plots free; rest locked (S2 adds the coin cost)
        await db.commit()


async def ensure_user(user_id: int) -> None:
    async with aiosqlite.connect(DB) as db:
        await db.execute("INSERT OR IGNORE INTO users (user_id) VALUES (?)", (user_id,))
        for i in range(PLOT_COUNT):
            await db.execute(
                "INSERT OR IGNORE INTO plots (user_id, idx, unlocked) VALUES (?, ?, ?)",
                (user_id, i, int(i < 2)),
            )
        await db.commit()


# ---------------------------------------------------------------- game math
def growth_boost(water: int) -> float:
    return {0: 1.0, 1: 1.35, 2: 1.12}.get(water, 0.72)  # 3+ = boggy


def yield_mult(water: int, fert: int) -> float:
    m = 1.0 + 0.22 * min(fert, 2)
    if water == 0:
        m *= 0.6
    if water >= 3:
        m *= max(0.35, 0.7 - 0.08 * (water - 3))
    return m


def progress(crop: str, planted_at: float, water: int) -> float:
    grow = CROPS[crop]["grow"] / growth_boost(water)
    return min(100.0, (time.time() - planted_at) / grow * 100)


# ---------------------------------------------------------------- handlers
@dp.message(CommandStart())
async def start(msg: Message) -> None:
    await ensure_user(msg.from_user.id)
    await msg.answer(
        "🌿 <b>HappyGrow</b> — welcome to the Republic of Loam!\n\n"
        "40🪙 in the jar, two plots of honest dirt.\n"
        "Tap <b>🌾 Farm</b> below. The carrots are waiting.",
        reply_markup=MAIN_KB,
        parse_mode="HTML",
    )


@dp.message(F.text == "🌾 Farm")
async def farm(msg: Message) -> None:
    await render_farm(msg.from_user.id, msg.answer)


async def render_farm(user_id: int, send) -> None:
    async with aiosqlite.connect(DB) as db:
        db.row_factory = aiosqlite.Row
        plots = await (await db.execute(
            "SELECT * FROM plots WHERE user_id = ? ORDER BY idx", (user_id,)
        )).fetchall()
    lines, buttons = ["🌾 <b>Your patch</b>", ""], []
    for p in plots:
        if not p["unlocked"]:
            lines.append(f"#{p['idx'] + 1} 🔒 locked dirt")
            continue
        if not p["crop"]:
            lines.append(f"#{p['idx'] + 1} ⬜ empty")
            buttons.append([InlineKeyboardButton(
                text=f"🌱 Plant #{p['idx'] + 1}", callback_data=f"plant:{p['idx']}")])
            continue
        pr = progress(p["crop"], p["planted_at"], p["water"])
        c = CROPS[p["crop"]]
        state = "🥀 burnt" if p["burnt"] else ("🧺 READY!" if pr >= 100 else f"{pr:.0f}%")
        lines.append(f"#{p['idx'] + 1} {c['emoji']} {state}  💧{p['water']} 🧪{p['fert']}")
        if p["burnt"]:
            buttons.append([InlineKeyboardButton(
                text=f"🧹 Clear #{p['idx'] + 1}", callback_data=f"clear:{p['idx']}")])
        elif pr >= 100:
            buttons.append([InlineKeyboardButton(
                text=f"🧺 Harvest #{p['idx'] + 1}", callback_data=f"harvest:{p['idx']}")])
        else:
            buttons.append([
                InlineKeyboardButton(text="💧", callback_data=f"water:{p['idx']}"),
                InlineKeyboardButton(text="🧪", callback_data=f"feed:{p['idx']}"),
                InlineKeyboardButton(text="⏳", callback_data="noop"),
            ])
    await send("\n".join(lines), reply_markup=InlineKeyboardMarkup(inline_keyboard=buttons),
               parse_mode="HTML")


@dp.message(F.text == "🧺 Satchel")
async def satchel(msg: Message) -> None:
    async with aiosqlite.connect(DB) as db:
        db.row_factory = aiosqlite.Row
        rows = await (await db.execute(
            "SELECT crop, qty FROM inv WHERE user_id = ? AND qty > 0", (msg.from_user.id,)
        )).fetchall()
    text = "\n".join(f"{CROPS[r['crop']]['emoji']} {r['crop'].title()} ×{r['qty']}" for r in rows)
    await msg.answer(f"🧺 <b>Satchel</b>\n{text or 'Empty. The moths approve.'}", parse_mode="HTML")


@dp.message(F.text == "🏪 Market")
async def market(msg: Message) -> None:
    async with aiosqlite.connect(DB) as db:
        db.row_factory = aiosqlite.Row
        rows = await (await db.execute(
            "SELECT crop, qty FROM inv WHERE user_id = ? AND qty > 0", (msg.from_user.id,)
        )).fetchall()
    buttons = [
        [InlineKeyboardButton(
            text=f"Sell all {CROPS[r['crop']]['emoji']} ({r['qty']}) · {CROPS[r['crop']]['price'] * r['qty']}🪙",
            callback_data=f"sell:{r['crop']}")]
        for r in rows if CROPS[r["crop"]]["price"] > 0
    ]
    await msg.answer(
        "🏪 <b>Market</b> — safe, boring, pays the bills.",
        reply_markup=InlineKeyboardMarkup(inline_keyboard=buttons) if buttons else None,
        parse_mode="HTML",
    )


@dp.message(F.text == "🌙 Night Stall")
async def night_stall(msg: Message) -> None:
    async with aiosqlite.connect(DB) as db:
        db.row_factory = aiosqlite.Row
        row = await (await db.execute(
            "SELECT qty FROM inv WHERE user_id = ? AND crop = 'giggle'", (msg.from_user.id,)
        )).fetchone()
        user = await (await db.execute(
            "SELECT heat FROM users WHERE user_id = ?", (msg.from_user.id,)
        )).fetchone()
    qty = row["qty"] if row else 0
    heat = user["heat"] if user else 0
    kb = InlineKeyboardMarkup(inline_keyboard=[[
        InlineKeyboardButton(text=f"🌙 Sell the sack ({qty})", callback_data="night")
    ]]) if qty else None
    await msg.answer(
        "🌙 <b>The night stall</b> — fictional Giggleweed №7 only.\n"
        f"Heat: {heat}/8 · confiscation risk: {min(60, 4 + heat * 6)}%\n"
        "Inspector Fig is polishing his bicycle nearby. All of this is comedy fiction.",
        reply_markup=kb, parse_mode="HTML",
    )


@dp.callback_query(F.data == "noop")
async def noop(q: CallbackQuery) -> None:
    await q.answer("It's growing. Dramatically.")


@dp.callback_query(F.data.startswith("plant:"))
async def plant_menu(q: CallbackQuery) -> None:
    idx = int(q.data.split(":")[1])
    async with aiosqlite.connect(DB) as db:
        user = await (await db.execute(
            "SELECT coins, level FROM users WHERE user_id = ?", (q.from_user.id,)
        )).fetchone()
    buttons = []
    for cid, c in CROPS.items():
        locked = user["level"] < c["lvl"]
        broke = user["coins"] < c["seed"]
        label = (f"{c['emoji']} {cid.title()} · {c['seed']}🪙"
                 + (f" 🔒 Lv{c['lvl']}" if locked else " 😅 broke" if broke else ""))
        buttons.append([InlineKeyboardButton(
            text=label, callback_data="noop" if (locked or broke) else f"seed:{idx}:{cid}")])
    await q.message.edit_text(
        "🌱 <b>Seed sack</b> — what goes in the dirt?",
        reply_markup=InlineKeyboardMarkup(inline_keyboard=buttons), parse_mode="HTML",
    )
    await q.answer()


@dp.callback_query(F.data.startswith("seed:"))
async def plant_seed(q: CallbackQuery) -> None:
    _, idx_s, crop = q.data.split(":")
    idx, c = int(idx_s), CROPS[crop]
    async with aiosqlite.connect(DB) as db:
        user = await (await db.execute(
            "SELECT coins FROM users WHERE user_id = ?", (q.from_user.id,)
        )).fetchone()
        if user["coins"] < c["seed"]:
            await q.answer("Not enough coins — sell something first!", show_alert=True)
            return
        await db.execute("UPDATE users SET coins = coins - ?, planted = planted + 1 WHERE user_id = ?",
                         (c["seed"], q.from_user.id))
        await db.execute(
            "UPDATE plots SET crop = ?, planted_at = ?, water = 0, fert = 0, burnt = 0 "
            "WHERE user_id = ? AND idx = ?", (crop, time.time(), q.from_user.id, idx))
        await db.commit()
    await q.message.edit_text(
        f"{c['emoji']} Planted <b>{crop}</b> in plot #{idx + 1}. "
        "Pro tip: the FIRST watering is the important one. 💧", parse_mode="HTML")
    await q.answer("Planted!")


@dp.callback_query(F.data.startswith("water:"))
async def water(q: CallbackQuery) -> None:
    idx = int(q.data.split(":")[1])
    async with aiosqlite.connect(DB) as db:
        p = await (await db.execute(
            "SELECT crop, water, burnt FROM plots WHERE user_id = ? AND idx = ?",
            (q.from_user.id, idx))).fetchone()
        if not p or not p["crop"] or p["burnt"]:
            await q.answer("Nothing to water there. The dirt files no complaint.")
            return
        new_w = p["water"] + 1
        await db.execute("UPDATE plots SET water = ? WHERE user_id = ? AND idx = ?",
                         (new_w, q.from_user.id, idx))
        await db.execute("UPDATE users SET watered = watered + 1 WHERE user_id = ?", (q.from_user.id,))
        await db.commit()
    msgs = {
        1: "💧 First watering! Roots drink deep. Growth +35%.",
        2: "💧 Second sip. Growth +12%. Diminishing returns, like applause.",
        3: "🌊 This is a bog now. Crop sulks; growth and yield take a hit.",
    }
    await q.message.answer(msgs.get(new_w, f"🌊 Plot #{idx + 1} is {30 + new_w * 6}% pond. The fish moved in."))
    await q.answer()


@dp.callback_query(F.data.startswith("feed:"))
async def feed(q: CallbackQuery) -> None:
    idx = int(q.data.split(":")[1])
    async with aiosqlite.connect(DB) as db:
        p = await (await db.execute(
            "SELECT crop, fert, burnt FROM plots WHERE user_id = ? AND idx = ?",
            (q.from_user.id, idx))).fetchone()
        if not p or not p["crop"] or p["burnt"]:
            await q.answer("You fertilize empty air. Scientists would have words.")
            return
        fert = p["fert"]
        if fert >= 2 or (fert == 1 and random.random() < 0.35):
            await db.execute("UPDATE plots SET burnt = 1 WHERE user_id = ? AND idx = ?",
                             (q.from_user.id, idx))
            await db.commit()
            await q.message.answer(
                f"🔥 Plot #{idx + 1} caught FERTILIZER BURN. A little is good; a lot is arson. "
                "Clear it and try again — failure is tuition.")
        else:
            await db.execute("UPDATE plots SET fert = fert + 1 WHERE user_id = ? AND idx = ?",
                             (q.from_user.id, idx))
            await db.commit()
            await q.message.answer(f"🧪 Plot #{idx + 1}: yield +22%. The crop flexes, quietly."
                                   if fert == 0 else "🧪 Second dose… the soil crackles ominously.")
    await q.answer()


@dp.callback_query(F.data.startswith("harvest:"))
async def harvest(q: CallbackQuery) -> None:
    idx = int(q.data.split(":")[1])
    async with aiosqlite.connect(DB) as db:
        p = await (await db.execute(
            "SELECT crop, planted_at, water, fert, burnt FROM plots WHERE user_id = ? AND idx = ?",
            (q.from_user.id, idx))).fetchone()
        if not p or not p["crop"]:
            await q.answer("Nothing to harvest.")
            return
        if p["burnt"]:
            await db.execute("UPDATE users SET coins = coins + 6 WHERE user_id = ?", (q.from_user.id,))
            await db.execute("UPDATE plots SET crop = NULL WHERE user_id = ? AND idx = ?",
                             (q.from_user.id, idx))
            await db.commit()
            await q.message.answer("🥀 You scrape together 6🪙 of tragic mulch. Compost sends regards.")
            await q.answer()
            return
        pr = progress(p["crop"], p["planted_at"], p["water"])
        if pr < 100:
            await q.answer(f"Not yet — {pr:.0f}%. It's doing its best.")
            return
        qty = max(1, round(2 * yield_mult(p["water"], p["fert"])))
        await db.execute(
            "INSERT INTO inv (user_id, crop, qty) VALUES (?, ?, ?) "
            "ON CONFLICT(user_id, crop) DO UPDATE SET qty = qty + ?",
            (q.from_user.id, p["crop"], qty, qty))
        await db.execute("UPDATE plots SET crop = NULL, water = 0, fert = 0 WHERE user_id = ? AND idx = ?",
                         (q.from_user.id, idx))
        await db.commit()
    await q.message.answer(f"🧺 +{qty}× {CROPS[p['crop']]['emoji']} {p['crop'].title()}! "
                           "The market awaits. So does the night.")
    await q.answer("Harvested!")


@dp.callback_query(F.data.startswith("clear:"))
async def clear(q: CallbackQuery) -> None:
    idx = int(q.data.split(":")[1])
    async with aiosqlite.connect(DB) as db:
        await db.execute("UPDATE plots SET crop = NULL, burnt = 0, water = 0, fert = 0 "
                         "WHERE user_id = ? AND idx = ?", (q.from_user.id, idx))
        await db.commit()
    await q.message.answer(f"🧹 Plot #{idx + 1} cleared. The soil needs a minute. And therapy.")
    await q.answer()


@dp.callback_query(F.data.startswith("sell:"))
async def sell(q: CallbackQuery) -> None:
    crop = q.data.split(":")[1]
    c = CROPS[crop]
    async with aiosqlite.connect(DB) as db:
        row = await (await db.execute(
            "SELECT qty FROM inv WHERE user_id = ? AND crop = ?", (q.from_user.id, crop))).fetchone()
        qty = row["qty"] if row else 0
        if qty <= 0 or c["price"] <= 0:
            await q.answer("Nothing to sell here. Giggleweed? Not in THIS market.")
            return
        value = qty * c["price"]
        await db.execute("UPDATE inv SET qty = 0 WHERE user_id = ? AND crop = ?", (q.from_user.id, crop))
        await db.execute("UPDATE users SET coins = coins + ?, sold = sold + ? WHERE user_id = ?",
                         (value, value, q.from_user.id))
        await db.commit()
    await q.message.answer(f"🏪 Sold {qty}× {c['emoji']} for <b>{value}🪙</b>.", parse_mode="HTML")
    await q.answer(f"+{value}🪙")


@dp.callback_query(F.data == "night")
async def night_deal(q: CallbackQuery) -> None:
    async with aiosqlite.connect(DB) as db:
        row = await (await db.execute(
            "SELECT qty FROM inv WHERE user_id = ? AND crop = 'giggle'", (q.from_user.id,))).fetchone()
        user = await (await db.execute(
            "SELECT heat FROM users WHERE user_id = ?", (q.from_user.id,))).fetchone()
        qty = row["qty"] if row else 0
        heat = user["heat"] if user else 0
        if qty <= 0:
            await q.answer("The stall wants Giggleweed only. Fictional, giggly — and absent.")
            return
        if random.random() * 100 < min(60, 4 + heat * 6):
            await db.execute("UPDATE inv SET qty = 0 WHERE user_id = ? AND crop = 'giggle'", (q.from_user.id,))
            await db.execute("UPDATE users SET heat = MIN(8, heat + 2) WHERE user_id = ?", (q.from_user.id,))
            await db.commit()
            await q.message.answer(
                f"🚨 INSPECTOR FIG swoops in on a very slow bicycle and “confiscates” {qty}× 🌿 "
                "for 'evidence purposes'. He is whistling. Heat rises.")
        else:
            value = qty * CROPS["giggle"]["night"]
            await db.execute("UPDATE inv SET qty = 0 WHERE user_id = ? AND crop = 'giggle'", (q.from_user.id,))
            await db.execute("UPDATE users SET coins = coins + ?, heat = MIN(8, heat + 1), sold = sold + ? "
                             "WHERE user_id = ?", (value, value, q.from_user.id))
            await db.commit()
            await q.message.answer(f"🌙 No questions asked: <b>+{value}🪙</b>. "
                                   f"Fig squints from across the street. Heat {min(8, heat + 1)}/8.",
                                   parse_mode="HTML")
    await q.answer()


async def main() -> None:
    await init_db()
    print("🌿 HappyGrow bot is awake. Ctrl+C to nap.")
    await dp.start_polling(bot)


if __name__ == "__main__":
    asyncio.run(main())
