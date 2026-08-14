import { useState } from "react";
import type { Action, CropId, GameState } from "../game/engine";
import { CROP_LIST, DAYS_PER_SEASON, SEASONS, seasonForDay, WEATHERS } from "../game/engine";
import Plot from "./Plot";
import FarmExtras from "./FarmExtras";
import { MoonIcon } from "./icons";

interface Props {
  state: GameState;
  dispatch: React.Dispatch<Action>;
}

export default function Farm({ state, dispatch }: Props) {
  const [plantingAt, setPlantingAt] = useState<number | null>(null);
  const season = seasonForDay(state.day);
  const sd = SEASONS[season];
  const wd = WEATHERS[state.weather];
  const daysLeft = DAYS_PER_SEASON - ((state.day - 1) % DAYS_PER_SEASON);

  return (
    <div>
      {/* field header */}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h2 className="font-display text-lg font-semibold text-moss-100">Your patch</h2>
        <span
          className="rounded-md border border-moss-700 bg-moss-850 px-2 py-0.5 font-mono text-[11px] font-semibold text-moss-300"
          title={sd.blurb}
        >
          {sd.emoji} {sd.name} · {daysLeft}d left
        </span>
        <span
          className="rounded-md border border-aqua-500/40 bg-aqua-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-aqua-300"
          title={`Weather affects growth ×${wd.growth.toFixed(2)}. Rain auto-waters dry plots.`}
        >
          {wd.emoji} {wd.name}
        </span>
        <span className="ml-auto font-mono text-[11px] text-moss-400">
          {state.plots.filter((p) => p.unlocked && p.crop).length}/{state.plots.filter((p) => p.unlocked).length} plots busy
        </span>
      </div>

      {/* the field, with live weather */}
      <div className="relative">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {state.plots.map((p, i) => (
            <Plot key={p.id} plot={p} index={i} coins={state.coins} season={season} dispatch={dispatch} onPlant={setPlantingAt} />
          ))}
        </div>
        {state.weather === "rainy" && <span className="rain-overlay pointer-events-none absolute inset-0 z-10 rounded-xl" aria-hidden />}
        {season === "winter" && <span className="snow-overlay pointer-events-none absolute inset-0 z-10 rounded-xl opacity-60" aria-hidden />}
      </div>

      <p className="mt-3 font-mono text-[11px] leading-relaxed text-moss-400">
        ⏱️ Prototype pace: 1 real second = 1 game second · a day is {45}s · a season is {DAYS_PER_SEASON} days. First watering gives the big
        boost, the third floods the plot, fertilizer #3 is a campfire, and {sd.name.toLowerCase()} is doing its thing to growth.
      </p>

      {/* animals + processing */}
      <FarmExtras state={state} dispatch={dispatch} />

      {/* seed picker modal */}
      {plantingAt !== null && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-moss-950/75 p-4 backdrop-blur-sm" onClick={() => setPlantingAt(null)}>
          <div className="anim-pop w-full max-w-md rounded-2xl border border-moss-600 bg-gradient-to-b from-moss-800 to-moss-900 p-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-baseline justify-between">
              <h3 className="font-display text-xl font-semibold text-moss-100">Seed sack</h3>
              <span className="font-mono text-xs text-moss-400">plot #{plantingAt + 1} · {state.coins}🪙 · {sd.emoji}{wd.emoji}</span>
            </div>
            <ul className="space-y-2">
              {CROP_LIST.map((c) => {
                const locked = state.level < c.unlock;
                const broke = state.coins < c.seedCost;
                const disabled = locked || broke;
                return (
                  <li
                    key={c.id}
                    className={`flex items-center gap-3 rounded-xl border p-2.5 transition-all ${
                      c.black ? "border-night-500/40 bg-night-500/5" : "border-moss-600/70 bg-moss-850"
                    } ${disabled ? "opacity-55" : "hover:-translate-y-0.5 hover:border-leaf-500/60"}`}
                  >
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-moss-900 text-2xl">{c.emoji}</span>
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1.5 font-display text-sm font-semibold text-moss-100">
                        {c.name}
                        {c.black && (
                          <span className="flex items-center gap-1 rounded-md bg-night-500/20 px-1.5 py-0.5 text-[10px] font-bold text-night-300">
                            <MoonIcon className="h-3 w-3" /> night stall only
                          </span>
                        )}
                      </p>
                      <p className="truncate text-[11px] italic text-moss-400">{c.blurb}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-moss-300">
                        {c.seedCost}🪙 seed · {c.black ? "💰 big money (ask no questions)" : `~${c.basePrice}🪙/unit`} · ⏳ {c.growSec}s
                      </p>
                    </div>
                    <button
                      disabled={disabled}
                      onClick={() => {
                        dispatch({ type: "plant", plot: plantingAt, crop: c.id as CropId });
                        setPlantingAt(null);
                      }}
                      className={`shrink-0 rounded-lg border px-3 py-2 text-xs font-extrabold transition-all active:scale-95 ${
                        disabled
                          ? "cursor-not-allowed border-moss-700 text-moss-400"
                          : "border-leaf-500/60 bg-leaf-500/15 text-leaf-300 hover:bg-leaf-500/30"
                      }`}
                    >
                      {locked ? `Lv ${c.unlock} 🔒` : broke ? "Broke 😅" : "Plant"}
                    </button>
                  </li>
                );
              })}
            </ul>
            <button
              onClick={() => setPlantingAt(null)}
              className="mt-3 w-full rounded-lg border border-moss-600 bg-moss-850 py-2 text-xs font-bold text-moss-300 transition-colors hover:bg-moss-700"
            >
              Never mind — the dirt can wait
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
