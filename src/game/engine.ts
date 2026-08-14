/* ============================================================
   HappyGrow — core game engine (mirrors the Telegram bot rules)
   All crops, strains and markets are fictional.
   ============================================================ */

export type CropId = "carrot" | "tomato" | "sunflower" | "giggle";
export type Tone = "info" | "good" | "warn" | "bad" | "night" | "sys";

export interface CropDef {
  id: CropId;
  name: string;
  emoji: string;
  young: string;
  seedCost: number;
  basePrice: number; // daytime market, 0 = not sold there
  nightBase: number; // night-stall price, 0 = not welcome there
  growSec: number;
  unlock: number;
  black?: boolean;
  blurb: string;
}

export const CROPS: Record<CropId, CropDef> = {
  carrot: {
    id: "carrot", name: "Carrot", emoji: "🥕", young: "🌱",
    seedCost: 10, basePrice: 22, nightBase: 0, growSec: 45, unlock: 1,
    blurb: "Reliable. Crunchy. Judges you silently.",
  },
  tomato: {
    id: "tomato", name: "Tomato", emoji: "🍅", young: "🌿",
    seedCost: 24, basePrice: 50, nightBase: 0, growSec: 80, unlock: 2,
    blurb: "The drama queen of the vegetable bed.",
  },
  sunflower: {
    id: "sunflower", name: "Sunflower", emoji: "🌻", young: "🌿",
    seedCost: 42, basePrice: 84, nightBase: 0, growSec: 115, unlock: 3,
    blurb: "Faces the sun. Faces your problems too.",
  },
  giggle: {
    id: "giggle", name: "Giggleweed", emoji: "🌿", young: "🍃",
    seedCost: 75, basePrice: 0, nightBase: 310, growSec: 140, unlock: 4, black: true,
    blurb: "Fictional strain №7 of the Republic of Loam. Strictly imaginary, legally leafy.",
  },
};
export const CROP_LIST: CropDef[] = [CROPS.carrot, CROPS.tomato, CROPS.sunflower, CROPS.giggle];

export interface PlotState {
  id: number;
  unlocked: boolean;
  crop: CropId | null;
  progress: number; // 0..100
  water: number;
  fert: number;
  burnt: boolean;
}

export interface Msg {
  id: number;
  text: string;
  tone: Tone;
  day: number;
}

export type MetricKey = "planted" | "watered" | "soldValue" | "nightSales";

export interface QuestDef {
  id: string;
  name: string;
  desc: string;
  metric: MetricKey;
  target: number;
  reward: number;
}

export const QUESTS: QuestDef[] = [
  { id: "q_plant", name: "First Furrows", desc: "Plant 3 seeds", metric: "planted", target: 3, reward: 30 },
  { id: "q_water", name: "Water Works", desc: "Water crops 5 times", metric: "watered", target: 5, reward: 40 },
  { id: "q_sell", name: "Market Day", desc: "Earn 150🪙 from sales", metric: "soldValue", target: 150, reward: 60 },
  { id: "q_night", name: "Risky Business", desc: "Survive one night-stall deal", metric: "nightSales", target: 1, reward: 100 },
];

export const PLOT_COUNT = 8;
export const FIRST_FREE_PLOTS = 4;
export const UNLOCK_COSTS = [0, 0, 0, 0, 60, 100, 150, 220];
export const TICK_MS = 1000;
export const TICKS_PER_DAY = 90;

export interface Toast {
  id: number;
  text: string;
  tone: "good" | "warn" | "night";
}

export interface GameState {
  coins: number;
  level: number;
  xpInto: number;
  day: number;
  tick: number;
  plots: PlotState[];
  satchel: Record<CropId, number>;
  mults: Record<CropId, number>;
  heat: number; // night-stall heat 0..8
  planted: number;
  watered: number;
  soldValue: number;
  nightSales: number;
  questsDone: string[];
  msgs: Msg[];
  toast: Toast | null;
  seq: number;
}

export type Action =
  | { type: "tick" }
  | { type: "plant"; plot: number; crop: CropId }
  | { type: "water"; plot: number }
  | { type: "feed"; plot: number }
  | { type: "harvest"; plot: number }
  | { type: "clear"; plot: number }
  | { type: "unlock"; plot: number }
  | { type: "sell"; crop: CropId; qty: number }
  | { type: "night"; qty: number }
  | { type: "reset" };

/* ---------------- helpers ---------------- */

export const xpNeed = (level: number) => 55 + (level - 1) * 55;

export function waterBoost(w: number): number {
  if (w <= 0) return 1;
  if (w === 1) return 1.35; // first watering: the big boost
  if (w === 2) return 1.12; // second: small boost
  return 0.72; // overwatered: crop sulks
}

export function yieldMult(p: PlotState): number {
  let m = 1;
  if (p.water === 0) m *= 0.6; // never watered → skinny harvest
  if (p.water >= 3) m *= Math.max(0.35, 0.7 - 0.08 * (p.water - 3));
  m *= 1 + 0.22 * Math.min(p.fert, 2);
  return m;
}

export const nightRiskPct = (heat: number) => Math.min(60, 4 + heat * 6);

const HARVEST_QUIPS: Record<CropId, string[]> = {
  carrot: ["They came out surprisingly polite.", "The dirt let go without a fight.", "One carrot looked vaguely famous."],
  tomato: ["Two of them are feuding. Ignore it.", "Juicy. Slightly theatrical.", "They demand a better trellis next time."],
  sunflower: ["The heads nod at you approvingly.", "One winked. You saw nothing.", "Sunshine, bottled."],
  giggle: ["It hums a little tune when picked.", "The leaves applaud themselves.", "Smuggler-grade giggles, entirely fictional."],
};
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

/* ---------------- state init / persistence ---------------- */

const SAVE_KEY = "happygrow-save-v1";

function freshPlots(): PlotState[] {
  return Array.from({ length: PLOT_COUNT }, (_, i) => ({
    id: i + 1,
    unlocked: i < FIRST_FREE_PLOTS,
    crop: null,
    progress: 0,
    water: 0,
    fert: 0,
    burnt: false,
  }));
}

export function initState(): GameState {
  return {
    coins: 40,
    level: 1,
    xpInto: 0,
    day: 1,
    tick: 0,
    plots: freshPlots(),
    satchel: { carrot: 0, tomato: 0, sunflower: 0, giggle: 0 },
    mults: { carrot: 1, tomato: 1, sunflower: 1, giggle: 1 },
    heat: 0,
    planted: 0,
    watered: 0,
    soldValue: 0,
    nightSales: 0,
    questsDone: [],
    msgs: [],
    toast: null,
    seq: 0,
  };
}

export function loadInitial(): GameState {
  const s = initState();
  say(s, "🌿 Welcome to HappyGrow, citizen of the Republic of Loam.", "info");
  say(s, "40🪙 in the jar, 4 plots of honest dirt. Plant something — carrots don't grow themselves.", "info");
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return s;
    const save = JSON.parse(raw) as Partial<GameState>;
    if (!save || typeof save.coins !== "number") return s;
    Object.assign(s, {
      coins: save.coins, level: save.level ?? 1, xpInto: save.xpInto ?? 0,
      day: save.day ?? 1, tick: save.tick ?? 0,
      plots: Array.isArray(save.plots) && save.plots.length === PLOT_COUNT ? save.plots : freshPlots(),
      satchel: { ...s.satchel, ...(save.satchel ?? {}) },
      mults: { ...s.mults, ...(save.mults ?? {}) },
      heat: save.heat ?? 0,
      planted: save.planted ?? 0, watered: save.watered ?? 0,
      soldValue: save.soldValue ?? 0, nightSales: save.nightSales ?? 0,
      questsDone: Array.isArray(save.questsDone) ? save.questsDone : [],
      seq: save.seq ?? 10,
    });
    say(s, "💾 Save loaded. Your farm missed you. The compost did not.", "sys");
    return s;
  } catch {
    return s;
  }
}

export function saveGame(s: GameState) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      coins: s.coins, level: s.level, xpInto: s.xpInto, day: s.day, tick: s.tick,
      plots: s.plots, satchel: s.satchel, mults: s.mults, heat: s.heat,
      planted: s.planted, watered: s.watered, soldValue: s.soldValue,
      nightSales: s.nightSales, questsDone: s.questsDone, seq: s.seq,
    }));
  } catch { /* storage unavailable — farm lives in the moment */ }
}

export function wipeSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch { /* noop */ }
}

/* ---------------- mutation helpers (operate on a cloned draft) ---------------- */

function say(s: GameState, text: string, tone: Tone) {
  s.seq += 1;
  s.msgs = [{ id: s.seq, text, tone, day: s.day }, ...s.msgs].slice(0, 40);
}

function toast(s: GameState, text: string, tone: Toast["tone"]) {
  s.seq += 1;
  s.toast = { id: s.seq, text, tone };
}

function gainXp(s: GameState, amount: number) {
  s.xpInto += amount;
  let need = xpNeed(s.level);
  while (s.xpInto >= need) {
    s.xpInto -= need;
    s.level += 1;
    const unlockName = CROP_LIST.find((c) => c.unlock === s.level)?.name;
    say(s, `⭐ Level ${s.level}! The soil respects you slightly more now.${unlockName ? ` Unlocked: ${unlockName}!` : ""}`, "good");
    toast(s, `⭐ Level ${s.level}${unlockName ? ` — ${unlockName} unlocked` : ""}`, "good");
    need = xpNeed(s.level);
  }
}

function checkQuests(s: GameState) {
  for (const q of QUESTS) {
    if (s.questsDone.includes(q.id)) continue;
    if (s[q.metric] >= q.target) {
      s.questsDone = [...s.questsDone, q.id];
      s.coins += q.reward;
      say(s, `📜 Quest done: “${q.name}” → +${q.reward}🪙. The Town Ledger approves.`, "good");
      toast(s, `📜 Quest reward: +${q.reward}🪙`, "good");
    }
  }
}

function resetPlot(p: PlotState) {
  p.crop = null; p.progress = 0; p.water = 0; p.fert = 0; p.burnt = false;
}

function clone(s: GameState): GameState {
  return {
    ...s,
    plots: s.plots.map((p) => ({ ...p })),
    satchel: { ...s.satchel },
    mults: { ...s.mults },
    questsDone: [...s.questsDone],
    msgs: [...s.msgs],
    toast: s.toast,
  };
}

/* ---------------- reducer ---------------- */

export function reducer(prev: GameState, a: Action): GameState {
  const s = clone(prev);

  switch (a.type) {
    case "tick": {
      s.tick += 1;
      for (const p of s.plots) {
        if (!p.crop || p.burnt || p.progress >= 100) continue;
        const def = CROPS[p.crop];
        const rate = (100 / def.growSec) * waterBoost(p.water);
        const next = Math.min(100, p.progress + rate);
        if (next >= 100 && p.progress < 100) {
          say(s, `${def.emoji} Plot #${p.id}: ${def.name.toLowerCase()} is READY. Harvest before it gets smug. 🧺`, "good");
        }
        p.progress = next;
      }
      if (s.tick % 4 === 0) {
        for (const c of CROP_LIST) {
          const lo = c.black ? 0.85 : 0.72;
          const hi = c.black ? 1.45 : 1.55;
          s.mults[c.id] = Math.min(hi, Math.max(lo, s.mults[c.id] + (Math.random() - 0.5) * 0.14));
        }
      }
      if (s.tick % 30 === 0 && s.heat > 0) s.heat -= 1;
      if (s.tick % TICKS_PER_DAY === 0) {
        s.day += 1;
        say(s, `☀️ Day ${s.day} dawns. The rooster is unionized but crows anyway.`, "sys");
      }
      return s;
    }

    case "plant": {
      const p = s.plots[a.plot];
      const def = CROPS[a.crop];
      if (!p || !p.unlocked || p.crop || p.burnt) return prev;
      if (s.level < def.unlock) { say(s, `🔒 ${def.name} unlocks at level ${def.unlock}. The seeds trust experience.`, "warn"); return s; }
      if (s.coins < def.seedCost) { say(s, `🪙 Not enough coins for ${def.name} seeds (${def.seedCost}🪙). Sell something. Or cry. Water is free.`, "warn"); return s; }
      s.coins -= def.seedCost;
      p.crop = a.crop; p.progress = 2; p.water = 0; p.fert = 0; p.burnt = false;
      s.planted += 1;
      say(s, `${def.emoji} Planted ${def.name.toLowerCase()} in plot #${p.id}. Pro tip: the FIRST watering is the important one. 💧`, "info");
      gainXp(s, 4);
      checkQuests(s);
      return s;
    }

    case "water": {
      const p = s.plots[a.plot];
      if (!p || !p.crop) {
        say(s, "💧 You water bare dirt. The dirt is unimpressed. The dirt files no complaint.", "info");
        return s;
      }
      if (p.burnt) {
        say(s, "💧 You water the ashes. Steam rises. It's very atmospheric and completely useless. Clear the plot instead.", "info");
        return s;
      }
      if (p.progress >= 100) {
        say(s, "💧 It's already ripe. This watering is purely ceremonial. Very soothing, though.", "info");
        return s;
      }
      p.water += 1;
      s.watered += 1;
      if (p.water === 1) say(s, `💧 Plot #${p.id}: first watering! Roots drink deep. Growth +35%.`, "good");
      else if (p.water === 2) say(s, `💧 Plot #${p.id}: second sip. Growth +12%. Diminishing returns, like applause.`, "good");
      else if (p.water === 3) say(s, `🌊 Plot #${p.id} is now a bog. Crop sulks. Growth and yield take a hit.`, "warn");
      else say(s, `🌊 Plot #${p.id} is ${Math.round(30 + p.water * 6)}% pond. The fish are moving in. Yield penalty deepens.`, "warn");
      checkQuests(s);
      return s;
    }

    case "feed": {
      const p = s.plots[a.plot];
      if (!p || !p.crop) {
        say(s, "🧪 You fertilize empty air. Scientists would have words.", "info");
        return s;
      }
      if (p.burnt) {
        say(s, "🧪 Adding fertilizer to a burnt crop is, scientifically speaking, a sequel nobody asked for.", "info");
        return s;
      }
      if (p.progress >= 100) {
        say(s, "🧪 It's already ready — save the science juice. Harvest instead!", "warn");
        return s;
      }
      const def = CROPS[p.crop];
      if (p.fert >= 2) {
        p.burnt = true;
        say(s, `🔥 Plot #${p.id}: the ${def.name.toLowerCase()} caught FERTILIZER BURN. Third dose was a campfire. Lesson learned — a little is good, a lot is arson.`, "bad");
        return s;
      }
      if (p.fert === 1 && Math.random() < 0.35) {
        p.burnt = true;
        say(s, `🔥 Plot #${p.id}: second dose was too spicy — ${def.name.toLowerCase()} burned at the roots. Like real life: learn from the crispy bits.`, "bad");
        return s;
      }
      p.fert += 1;
      if (p.fert === 1) say(s, `🧪 Plot #${p.id}: light feeding. Yield +22%. The crop flexes, quietly.`, "good");
      else say(s, `🧪 Plot #${p.id}: second dose… the soil crackles ominously. Yield +22%, anxiety +100%.`, "warn");
      return s;
    }

    case "harvest": {
      const p = s.plots[a.plot];
      if (!p || !p.crop) { say(s, "🧺 You harvest vibes from an empty plot. Zero calories.", "info"); return s; }
      const def = CROPS[p.crop];
      if (p.burnt) {
        s.coins += 6;
        say(s, `🥀 Plot #${p.id}: you scrape together 6🪙 of tragic, charcoal-scented mulch. Compost sends its regards.`, "warn");
        gainXp(s, 3);
        resetPlot(p);
        return s;
      }
      if (p.progress < 100) {
        say(s, `⏳ Plot #${p.id}: not yet. It's doing its best. (${Math.floor(p.progress)}%)`, "info");
        return s;
      }
      const mult = yieldMult(p);
      const qty = Math.max(1, Math.round(2 * mult));
      const notes: string[] = [];
      if (p.water === 0) notes.push("never watered → skinny yield");
      if (p.water >= 3) notes.push("overwatered → soggy yield");
      if (p.fert > 0) notes.push(`fed ×${p.fert} → plumper yield`);
      s.satchel[p.crop] += qty;
      say(s, `🧺 Plot #${p.id}: +${qty}× ${def.emoji} ${def.name}! ${pick(HARVEST_QUIPS[p.crop])}${notes.length ? ` (${notes.join("; ")})` : ""}`, "good");
      gainXp(s, 14);
      resetPlot(p);
      return s;
    }

    case "clear": {
      const p = s.plots[a.plot];
      if (!p) return prev;
      if (p.burnt) say(s, `🧹 Plot #${p.id}: tragic remains cleared. The soil needs a minute. And therapy.`, "info");
      resetPlot(p);
      return s;
    }

    case "unlock": {
      const p = s.plots[a.plot];
      if (!p || p.unlocked) return prev;
      const cost = UNLOCK_COSTS[a.plot] ?? 999;
      if (s.coins < cost) { say(s, `🪙 Plot #${p.id} costs ${cost}🪙. The dirt lawyer is firm on price.`, "warn"); return s; }
      s.coins -= cost;
      p.unlocked = true;
      say(s, `🗺️ Plot #${p.id} is yours! More dirt, more dreams, more ways to overwater things.`, "good");
      gainXp(s, 8);
      return s;
    }

    case "sell": {
      const def = CROPS[a.crop];
      if (def.black) {
        say(s, `🌿 The market gardener stares at the giggling leaves, then at you, then at the leaves again. “${def.name}? Not HERE, friend. Try the night stall.”`, "warn");
        return s;
      }
      const have = s.satchel[a.crop];
      if (have <= 0) { say(s, `🧺 No ${def.name.toLowerCase()} in the satchel. The stallkeeper pretends not to laugh.`, "info"); return s; }
      const qty = Math.min(have, a.qty);
      const unit = Math.round(def.basePrice * s.mults[a.crop]);
      const value = unit * qty;
      s.satchel[a.crop] -= qty;
      s.coins += value;
      s.soldValue += value;
      say(s, `🏪 Sold ${qty}× ${def.emoji} for ${value}🪙 (@${unit} each). Market mood: ${s.mults[a.crop] >= 1 ? "bullish on vegetables" : "meh, but sold"}.`, "good");
      checkQuests(s);
      return s;
    }

    case "night": {
      const have = s.satchel.giggle;
      if (have <= 0) { say(s, "🌙 The night stall wants Giggleweed only. Fictional, giggly, and currently not in your satchel.", "night"); return s; }
      const qty = Math.min(have, a.qty);
      const risk = nightRiskPct(s.heat);
      if (Math.random() * 100 < risk) {
        s.satchel.giggle -= qty;
        s.heat = Math.min(8, s.heat + 2);
        say(s, `🚨 INSPECTOR FIG swoops in on a very slow bicycle and “confiscates” ${qty}× 🌿 for 'evidence purposes'. He is whistling. Heat rises to ${s.heat}.`, "bad");
        return s;
      }
      const unit = Math.round(CROPS.giggle.nightBase * s.mults.giggle);
      const value = unit * qty;
      s.satchel.giggle -= qty;
      s.coins += value;
      s.soldValue += value;
      s.nightSales += 1;
      s.heat = Math.min(8, s.heat + 1);
      say(s, `🌙 No questions asked: +${value}🪙 for ${qty}× 🌿 Giggleweed. Inspector Fig squints from across the street. Heat ${s.heat}/8.`, "night");
      gainXp(s, 10);
      checkQuests(s);
      return s;
    }

    case "reset":
      return loadInitial();

    default:
      return prev;
  }
}
