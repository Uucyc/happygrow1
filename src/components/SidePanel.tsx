import { useState } from "react";
import type { Action, CropId, GameState } from "../game/engine";
import { CROPS, CROP_LIST, dayUnitPrice, nightRiskPct, nightUnitPrice, processedPrice, QUESTS, RECIPES, repTierOf } from "../game/engine";
import { CheckIcon, FlameIcon, MoonIcon, SackIcon, StallIcon, TrendDownIcon, TrendUpIcon } from "./icons";

type Tab = "satchel" | "market" | "night";

export default function SidePanel({ state, dispatch }: { state: GameState; dispatch: React.Dispatch<Action> }) {
  const [tab, setTab] = useState<Tab>("market");
  const risk = nightRiskPct(state.heat, state.rep);
  const dayCrops = CROP_LIST.filter((c) => !c.black);
  const giggleUnit = nightUnitPrice(state);
  const tier = repTierOf(state.rep);
  const shelfCount = RECIPES.reduce((n, r) => n + state.processed[r.id], 0);

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "satchel", label: "Satchel", icon: <SackIcon className="h-4 w-4" /> },
    { id: "market", label: "Market", icon: <StallIcon className="h-4 w-4" /> },
    { id: "night", label: "Night Stall", icon: <MoonIcon className="h-4 w-4" /> },
  ];

  return (
    <section className="panel overflow-hidden">
      {/* tabs */}
      <div className="flex border-b border-moss-700">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex flex-1 items-center justify-center gap-1.5 px-2 py-3 text-xs font-extrabold tracking-wide transition-all ${
              tab === t.id
                ? t.id === "night"
                  ? "border-b-2 border-night-400 bg-night-500/10 text-night-300"
                  : "border-b-2 border-leaf-400 bg-moss-800/70 text-leaf-300"
                : "text-moss-400 hover:bg-moss-800/50 hover:text-moss-200"
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      <div className="p-3.5">
        {/* ---------- SATCHEL ---------- */}
        {tab === "satchel" && (
          <ul className="space-y-2">
            {CROP_LIST.map((c) => (
              <li key={c.id} className="flex items-center gap-3 rounded-lg border border-moss-700 bg-moss-850 px-3 py-2">
                <span className="text-xl">{c.emoji}</span>
                <span className="flex-1 text-sm font-bold text-moss-100">{c.name}</span>
                <span className="font-mono text-sm font-semibold text-moss-300">×{state.satchel[c.id]}</span>
              </li>
            ))}
            <li className="flex items-center gap-3 rounded-lg border border-sun-500/30 bg-moss-850 px-3 py-2">
              <span className="text-xl">🥚</span>
              <span className="flex-1 text-sm font-bold text-moss-100">Coop eggs</span>
              <span className="font-mono text-sm font-semibold text-moss-300">×{state.eggs}</span>
            </li>
            {shelfCount > 0 && (
              <li className="rounded-lg border border-ember-500/30 bg-moss-850 px-3 py-2">
                {RECIPES.filter((r) => state.processed[r.id] > 0).map((r) => (
                  <span key={r.id} className="mr-3 inline-flex items-center gap-1 text-sm font-bold text-moss-100">
                    {r.emoji} <span className="font-mono text-xs text-moss-300">×{state.processed[r.id]}</span>
                  </span>
                ))}
                <span className="ml-1 text-[11px] italic text-moss-400">pantry goods</span>
              </li>
            )}
            <li className="rounded-lg bg-moss-900/70 px-3 py-2 text-[11px] italic leading-relaxed text-moss-400">
              Everything you harvest, collect and process lands here. In the bot, this is the “🧺 Satchel” reply-keyboard menu.
            </li>
          </ul>
        )}

        {/* ---------- DAY MARKET ---------- */}
        {tab === "market" && (
          <div className="space-y-2">
            {dayCrops.map((c) => {
              const unit = dayUnitPrice(state, c.id);
              const up = state.mults[c.id] >= 1.03;
              const down = state.mults[c.id] <= 0.97;
              const have = state.satchel[c.id];
              return (
                <div key={c.id} className="rounded-lg border border-moss-700 bg-moss-850 p-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{c.emoji}</span>
                    <span className="text-sm font-bold text-moss-100">{c.name}</span>
                    <span className={`ml-auto flex items-center gap-1 font-mono text-sm font-semibold tabular-nums ${up ? "text-leaf-300" : down ? "text-tomato-400" : "text-moss-300"}`}>
                      {up ? <TrendUpIcon className="h-3.5 w-3.5" /> : down ? <TrendDownIcon className="h-3.5 w-3.5" /> : null}
                      {unit}🪙
                    </span>
                  </div>
                  <div className="mt-2 flex gap-1.5">
                    <span className="flex-1 rounded-md bg-moss-900 px-2 py-1.5 text-center font-mono text-[11px] text-moss-300">own {have}</span>
                    <button
                      disabled={have < 1}
                      onClick={() => dispatch({ type: "sell", crop: c.id, qty: 1 })}
                      className="flex-1 rounded-md border border-leaf-500/50 bg-leaf-500/10 py-1.5 text-[11px] font-extrabold text-leaf-300 transition-all hover:bg-leaf-500/25 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Sell 1
                    </button>
                    <button
                      disabled={have < 1}
                      onClick={() => dispatch({ type: "sell", crop: c.id, qty: have })}
                      className="flex-1 rounded-md border border-sun-500/50 bg-sun-500/10 py-1.5 text-[11px] font-extrabold text-sun-300 transition-all hover:bg-sun-500/25 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      All ({have})
                    </button>
                  </div>
                </div>
              );
            })}

            {/* pantry goods */}
            <p className="pt-1 font-mono text-[10.5px] font-semibold uppercase tracking-widest text-ember-400">🛖 Pantry goods</p>
            {RECIPES.map((r) => {
              const stock = state.processed[r.id];
              const unit = processedPrice(state, r);
              return (
                <div key={r.id} className="rounded-lg border border-moss-700 bg-moss-850 p-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{r.emoji}</span>
                    <span className="text-sm font-bold text-moss-100">{r.name}</span>
                    <span className="ml-auto font-mono text-sm font-semibold tabular-nums text-moss-300">{unit}🪙</span>
                  </div>
                  <div className="mt-2 flex gap-1.5">
                    <span className="flex-1 rounded-md bg-moss-900 px-2 py-1.5 text-center font-mono text-[11px] text-moss-300">shelf {stock}</span>
                    <button
                      disabled={stock < 1}
                      onClick={() => dispatch({ type: "sellProcessed", recipe: r.id, qty: 1 })}
                      className="flex-1 rounded-md border border-leaf-500/50 bg-leaf-500/10 py-1.5 text-[11px] font-extrabold text-leaf-300 transition-all hover:bg-leaf-500/25 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Sell 1
                    </button>
                    <button
                      disabled={stock < 1}
                      onClick={() => dispatch({ type: "sellProcessed", recipe: r.id, qty: stock })}
                      className="flex-1 rounded-md border border-sun-500/50 bg-sun-500/10 py-1.5 text-[11px] font-extrabold text-sun-300 transition-all hover:bg-sun-500/25 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      All ({stock})
                    </button>
                  </div>
                </div>
              );
            })}

            <p className="rounded-lg border border-dashed border-moss-600 px-3 py-2 text-center text-[11px] italic text-moss-400">
              🌿 Giggleweed? The daytime market has never seen it. Nope. Not here. Try after dark.
              <br />⭐ Reputation “{tier.name}” pays ×{tier.priceBonus.toFixed(2)} on everything above.
            </p>
          </div>
        )}

        {/* ---------- NIGHT STALL ---------- */}
        {tab === "night" && (
          <div className="space-y-2.5">
            <div className="rounded-xl border border-night-500/40 bg-[radial-gradient(130%_120%_at_50%_0%,#33183a_0%,#1b0f22_70%)] p-3">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🌿</span>
                <div>
                  <p className="font-display text-sm font-semibold text-night-300">Giggleweed · strain №7</p>
                  <p className="text-[11px] italic text-moss-300">100% fictional. 100% imaginary. 0% real botany.</p>
                </div>
                <span className="ml-auto font-mono text-base font-bold tabular-nums text-night-300">{giggleUnit}🪙</span>
              </div>

              <div className="mt-3">
                <div className="mb-1 flex items-center justify-between font-mono text-[11px] text-moss-300">
                  <span className="flex items-center gap-1">
                    <FlameIcon className="h-3.5 w-3.5" /> Inspector Fig heat: {state.heat}/8
                  </span>
                  <span className="text-night-300">{risk}% confiscation risk</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-moss-950/80">
                  <span
                    className="block h-full rounded-full bg-gradient-to-r from-ember-400 via-tomato-400 to-night-400 transition-all duration-500"
                    style={{ width: `${risk}%` }}
                  />
                </div>
                {tier.nightRiskMod !== 0 && (
                  <p className="mt-1 text-right font-mono text-[10.5px] text-moss-400">
                    ⭐ “{tier.name}” reputation lowers risk by {Math.abs(tier.nightRiskMod)}% — even Fig likes you.
                  </p>
                )}
              </div>

              <div className="mt-3 flex gap-1.5">
                <button
                  disabled={state.satchel.giggle < 1}
                  onClick={() => dispatch({ type: "night", qty: 1 })}
                  className="flex-1 rounded-lg border border-night-500/60 bg-night-500/15 py-2 text-xs font-extrabold text-night-300 transition-all hover:bg-night-500/30 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  🌙 Sell 1
                </button>
                <button
                  disabled={state.satchel.giggle < 1}
                  onClick={() => dispatch({ type: "night", qty: state.satchel.giggle })}
                  className="flex-1 rounded-lg border border-night-400 bg-night-500/25 py-2 text-xs font-extrabold text-night-300 shadow-[0_0_18px_-8px_#e86fb4] transition-all hover:bg-night-500/40 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Whole sack ({state.satchel.giggle})
                </button>
              </div>
            </div>
            <p className="text-[11px] italic leading-relaxed text-moss-400">
              High price, real risk, zero actual crime — every deal can go sideways to Inspector Fig's bicycle.
              Winter scarcity pays +35%. Heat cools over time. All of this is comedy fiction in a made-up country.
            </p>
          </div>
        )}
      </div>

      {/* ---------- QUESTS ---------- */}
      <div className="border-t border-moss-700 p-3.5">
        <p className="mb-2 font-display text-sm font-semibold text-moss-200">📜 Town Ledger quests</p>
        <ul className="space-y-2">
          {QUESTS.map((q) => {
            const val = Math.min(q.target, state[q.metric]);
            const done = state.questsDone.includes(q.id);
            const pct = Math.round((val / q.target) * 100);
            return (
              <li key={q.id} className={`rounded-lg border px-3 py-2 transition-colors ${done ? "border-leaf-500/40 bg-leaf-500/5" : "border-moss-700 bg-moss-850"}`}>
                <div className="flex items-center gap-2">
                  {done ? (
                    <span className="grid h-4.5 w-4.5 place-items-center rounded-full bg-leaf-500 text-moss-950">
                      <CheckIcon className="h-3 w-3" />
                    </span>
                  ) : (
                    <span className="h-4.5 w-4.5 rounded-full border-2 border-moss-500" />
                  )}
                  <span className={`text-xs font-extrabold ${done ? "text-leaf-300 line-through decoration-2" : "text-moss-100"}`}>{q.name}</span>
                  <span className="ml-auto font-mono text-[11px] text-sun-300">+{q.reward}🪙</span>
                </div>
                <p className="mb-1.5 mt-0.5 pl-6.5 text-[11px] text-moss-400">{q.desc}</p>
                <div className="ml-6.5 h-1.5 overflow-hidden rounded-full bg-moss-950/70">
                  <span className={`block h-full rounded-full transition-all duration-500 ${done ? "bg-leaf-400" : "bg-sun-400"}`} style={{ width: `${pct}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
