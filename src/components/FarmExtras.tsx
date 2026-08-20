import type { Action, GameState } from "../game/engine";
import { CROPS, EGG_PRICE, EGG_TICKS, henCost, MAX_HENS, processedPrice, RECIPES } from "../game/engine";

interface Props {
  state: GameState;
  dispatch: React.Dispatch<Action>;
}

export default function FarmExtras({ state, dispatch }: Props) {
  const cost = henCost(state.hens);
  const eggPct = Math.min(100, Math.round((state.eggTick / EGG_TICKS) * 100));

  return (
    <div className="mt-5 grid gap-3 md:grid-cols-2">
      {/* ================= COOP ================= */}
      <section className="panel relative overflow-hidden p-4">
        <span className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-sun-400/10 blur-2xl" aria-hidden />
        <div className="mb-3 flex items-center gap-2">
          <span className="text-2xl">🐔</span>
          <h3 className="font-display text-base font-semibold text-moss-100">The Coop</h3>
          <span className="rounded-md border border-sun-500/40 bg-sun-500/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-sun-300">animals system</span>
          <span className="ml-auto font-mono text-[11px] text-moss-400">🥚 {EGG_PRICE}🪙 each</span>
        </div>

        {/* perches */}
        <div className="mb-3 grid grid-cols-3 gap-2">
          {Array.from({ length: MAX_HENS }, (_, i) => (
            <div
              key={i}
              className={`grid h-16 place-items-center rounded-lg border text-3xl transition-all ${
                i < state.hens
                  ? "border-sun-500/40 bg-gradient-to-b from-moss-800 to-moss-900 shadow-[inset_0_-10px_16px_-10px_rgba(245,195,77,0.25)]"
                  : "border-dashed border-moss-600/70 bg-moss-900/50"
              }`}
            >
              {i < state.hens ? (
                <span className="anim-peck" style={{ animationDelay: `${i * 0.7}s` }}>🐔</span>
              ) : (
                <span className="font-mono text-[10px] font-semibold text-moss-500">empty perch</span>
              )}
            </div>
          ))}
        </div>

        {/* clutch progress */}
        <div className="mb-3">
          <div className="mb-1 flex justify-between font-mono text-[10.5px] text-moss-400">
            <span>next clutch</span>
            <span>{state.hens > 0 ? `${EGG_TICKS - state.eggTick}s` : "hire a hen first"}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-moss-950/70">
            <span className="block h-full rounded-full bg-gradient-to-r from-sun-500 to-sun-300 transition-all duration-700" style={{ width: `${state.hens > 0 ? eggPct : 0}%` }} />
          </div>
        </div>

        <div className="flex gap-1.5">
          <button
            disabled={state.hens >= MAX_HENS || state.coins < cost}
            onClick={() => dispatch({ type: "buyHen" })}
            className="flex-1 rounded-lg border border-sun-500/50 bg-sun-500/10 py-2 text-xs font-extrabold text-sun-300 transition-all hover:bg-sun-500/25 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {state.hens >= MAX_HENS ? "Coop full 🐔🐔🐔" : `Hire hen · ${cost}🪙`}
          </button>
          <button
            disabled={state.eggs < 1}
            onClick={() => dispatch({ type: "sellEggs", qty: 1 })}
            className="flex-1 rounded-lg border border-moss-600 bg-moss-850 py-2 text-xs font-extrabold text-moss-200 transition-all hover:bg-moss-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Sell 1 🥚
          </button>
          <button
            disabled={state.eggs < 1}
            onClick={() => dispatch({ type: "sellEggs", qty: state.eggs })}
            className="flex-1 rounded-lg border border-moss-600 bg-moss-850 py-2 text-xs font-extrabold text-moss-200 transition-all hover:bg-moss-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            All ({state.eggs})
          </button>
        </div>
        <p className="mt-2.5 text-[11px] italic text-moss-400">
          Hens are idle-proof: they lay while you're away. They ignore seasons, weather, and your feelings.
        </p>
      </section>

      {/* ================= SHED ================= */}
      <section className="panel relative overflow-hidden p-4">
        <span className="pointer-events-none absolute -left-10 -bottom-10 h-32 w-32 rounded-full bg-ember-500/10 blur-2xl" aria-hidden />
        <div className="mb-3 flex items-center gap-2">
          <span className="text-2xl">🛖</span>
          <h3 className="font-display text-base font-semibold text-moss-100">Processing Shed</h3>
          <span className="rounded-md border border-ember-500/40 bg-ember-500/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-ember-400">processing system</span>
        </div>

        <ul className="space-y-2">
          {RECIPES.map((r) => {
            const have = state.satchel[r.from];
            const stock = state.processed[r.id];
            const unit = processedPrice(state, r);
            const can = have >= r.need;
            return (
              <li key={r.id} className={`rounded-lg border p-2.5 transition-all ${can ? "border-ember-500/40 bg-moss-850 hover:border-ember-500/70" : "border-moss-700 bg-moss-900/60"}`}>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11.5px] font-bold text-moss-200">
                    {r.need}×{CROPS[r.from].emoji} <span className="text-moss-500">→</span> 1×{r.emoji}
                  </span>
                  <span className="text-sm font-extrabold text-moss-100">{r.name}</span>
                  <span className="ml-auto font-mono text-[11.5px] font-bold tabular-nums text-sun-300">~{unit}🪙</span>
                </div>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <span className={`rounded-md px-1.5 py-0.5 font-mono text-[10.5px] font-bold ${can ? "bg-leaf-500/15 text-leaf-300" : "bg-moss-800 text-moss-400"}`}>
                    have {have}/{r.need} {CROPS[r.from].emoji}
                  </span>
                  <span className="rounded-md bg-moss-800 px-1.5 py-0.5 font-mono text-[10.5px] font-bold text-moss-300">shelf ×{stock}</span>
                  <div className="ml-auto flex gap-1.5">
                    <button
                      disabled={!can}
                      onClick={() => dispatch({ type: "process", recipe: r.id })}
                      className="rounded-md border border-ember-500/50 bg-ember-500/10 px-2.5 py-1 text-[11px] font-extrabold text-ember-400 transition-all hover:bg-ember-500/25 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      🛖 Process
                    </button>
                    <button
                      disabled={stock < 1}
                      onClick={() => dispatch({ type: "sellProcessed", recipe: r.id, qty: stock })}
                      className="rounded-md border border-sun-500/50 bg-sun-500/10 px-2.5 py-1 text-[11px] font-extrabold text-sun-300 transition-all hover:bg-sun-500/25 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Sell
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mt-2.5 text-[11px] italic text-moss-400">
          Turn 3 raw crops into 1 artisanal good worth more than the sum. In the bot, this is the “🛖 Shed” reply-keyboard tab.
        </p>
      </section>
    </div>
  );
}
