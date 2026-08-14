import type { Action, PlotState, Season } from "../game/engine";
import { CROPS, SEASONS, UNLOCK_COSTS } from "../game/engine";
import { LockIcon, SproutIcon } from "./icons";

interface Props {
  plot: PlotState;
  index: number;
  coins: number;
  season: Season;
  dispatch: React.Dispatch<Action>;
  onPlant: (index: number) => void;
}

const STAGE_BG: Record<Season, string> = {
  spring: "radial-gradient(120% 100% at 50% 0%, #2a4a33 0%, #16291c 72%)",
  summer: "radial-gradient(120% 100% at 50% 0%, #35522b 0%, #1a2b16 72%)",
  autumn: "radial-gradient(120% 100% at 50% 0%, #3d3d24 0%, #1c2415 72%)",
  winter: "radial-gradient(120% 100% at 50% 0%, #22343d 0%, #14212a 72%)",
};

export default function Plot({ plot, index, coins, season, dispatch, onPlant }: Props) {
  const def = plot.crop ? CROPS[plot.crop] : null;
  const ready = !!def && !plot.burnt && plot.progress >= 100;
  const overwatered = !!plot.crop && plot.water >= 3;
  const cost = UNLOCK_COSTS[index] ?? 999;

  /* ---- stage emoji & classes ---- */
  let glyph = "";
  let glyphClass = "text-5xl sm:text-6xl transition-transform duration-300";
  if (def && plot.burnt) {
    glyph = "🥀";
    glyphClass += " scorched";
  } else if (ready && def) {
    glyph = def.emoji;
    glyphClass += " anim-ready drop-shadow-[0_0_14px_rgba(245,195,77,0.45)]";
  } else if (def) {
    glyph = plot.progress < 18 ? "🌱" : def.young;
    glyphClass += overwatered ? " droop" : " anim-sway";
    if (plot.progress < 18) glyphClass = glyphClass.replace("text-5xl sm:text-6xl", "text-3xl sm:text-4xl");
  }

  const barColor = plot.burnt
    ? "bg-tomato-400"
    : ready
      ? "bg-sun-400"
      : overwatered
        ? "bg-aqua-400"
        : "bg-leaf-400";

  return (
    <div
      className={`group relative flex flex-col overflow-hidden rounded-xl border transition-all duration-300 ${
        plot.unlocked
          ? ready
            ? "-translate-y-0.5 border-sun-500/60 bg-gradient-to-b from-moss-800 to-moss-900 shadow-[0_10px_30px_-14px_rgba(245,195,77,0.5)] hover:-translate-y-1.5"
            : "border-moss-600/70 bg-gradient-to-b from-moss-800 to-moss-900 hover:-translate-y-1.5 hover:border-leaf-500/50 hover:shadow-[0_16px_34px_-16px_rgba(143,209,79,0.45)]"
          : "border-dashed border-moss-600/60 bg-moss-900/60 hover:border-sun-500/50"
      }`}
    >
      {/* plot header */}
      <div className="flex items-center justify-between px-2.5 pt-2">
        <span className="font-mono text-[10px] font-semibold tracking-widest text-moss-400">#{String(plot.id).padStart(2, "0")}</span>
        <span className="flex items-center gap-1">
          {plot.crop && plot.water > 0 && (
            <span className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${overwatered ? "bg-aqua-500/20 text-aqua-300" : "bg-aqua-500/10 text-aqua-400"}`}>
              💧{plot.water}
            </span>
          )}
          {plot.crop && plot.fert > 0 && (
            <span className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${plot.fert >= 2 ? "bg-ember-500/25 text-ember-400" : "bg-ember-500/10 text-ember-400"}`}>
              🧪{plot.fert}
            </span>
          )}
        </span>
      </div>

      {/* stage visual — tinted by season */}
      <div
        className="relative mx-2.5 mt-1 grid h-28 place-items-center overflow-hidden rounded-lg sm:h-32"
        style={{ background: STAGE_BG[season] }}
        title={plot.unlocked ? `${SEASONS[season].emoji} ${SEASONS[season].name}: ${SEASONS[season].blurb}` : undefined}
      >
        {ready && <span className="anim-glow absolute h-20 w-20 rounded-full bg-sun-400/25 blur-xl" aria-hidden />}
        {plot.burnt && <span className="absolute h-20 w-20 rounded-full bg-tomato-500/20 blur-xl" aria-hidden />}

        {!plot.unlocked ? (
          <LockIcon className="h-8 w-8 text-moss-500 transition-transform duration-300 group-hover:scale-110" />
        ) : !def ? (
          <span className="grid place-items-center text-moss-500 transition-all duration-300 group-hover:scale-110 group-hover:text-leaf-400">
            <SproutIcon className="h-9 w-9 opacity-50" />
          </span>
        ) : (
          <span key={`${glyph}-${plot.burnt}`} className={`anim-pop relative ${glyphClass}`}>{glyph}</span>
        )}

        {/* soil strip */}
        <span className={`soil-speck absolute inset-x-0 bottom-0 h-6 ${plot.unlocked ? "bg-[#2a1d12]/80" : "bg-moss-900/80"}`} aria-hidden />
      </div>

      {/* progress */}
      {plot.unlocked && def && (
        <div className="px-2.5 pt-2">
          <div className="h-1.5 overflow-hidden rounded-full bg-moss-950/70">
            <span className={`block h-full rounded-full transition-all duration-700 ${barColor}`} style={{ width: `${plot.burnt ? 100 : plot.progress}%` }} />
          </div>
        </div>
      )}

      {/* actions */}
      <div className="mt-auto flex gap-1.5 p-2.5">
        {!plot.unlocked && (
          <button
            onClick={() => dispatch({ type: "unlock", plot: index })}
            className={`flex-1 rounded-lg border px-2 py-2 text-xs font-extrabold transition-all ${
              coins >= cost
                ? "border-sun-500/60 bg-sun-500/10 text-sun-300 hover:bg-sun-500/25 active:scale-95"
                : "cursor-not-allowed border-moss-700 bg-moss-850 text-moss-400"
            }`}
          >
            🔓 Unlock · {cost}🪙
          </button>
        )}

        {plot.unlocked && !def && (
          <button
            onClick={() => onPlant(index)}
            className="flex-1 rounded-lg border border-leaf-500/50 bg-leaf-500/10 px-2 py-2 text-xs font-extrabold text-leaf-300 transition-all hover:bg-leaf-500/25 active:scale-95"
          >
            🌱 Plant
          </button>
        )}

        {plot.unlocked && def && !plot.burnt && !ready && (
          <>
            <button
              onClick={() => dispatch({ type: "water", plot: index })}
              className="flex-1 rounded-lg border border-aqua-500/50 bg-aqua-500/10 px-2 py-2 text-xs font-extrabold text-aqua-300 transition-all hover:bg-aqua-500/25 active:scale-95"
            >
              💧 Water
            </button>
            <button
              onClick={() => dispatch({ type: "feed", plot: index })}
              className={`flex-1 rounded-lg border px-2 py-2 text-xs font-extrabold transition-all active:scale-95 ${
                plot.fert === 0
                  ? "border-ember-500/50 bg-ember-500/10 text-ember-400 hover:bg-ember-500/25"
                  : plot.fert === 1
                    ? "border-ember-500/70 bg-ember-500/15 text-ember-400 hover:bg-ember-500/30"
                    : "border-tomato-500/70 bg-tomato-500/15 text-tomato-400 hover:bg-tomato-500/30"
              }`}
            >
              {plot.fert === 0 ? "🧪 Feed" : plot.fert === 1 ? "🧪 Again?" : "🔥 Final dose"}
            </button>
          </>
        )}

        {plot.unlocked && def && plot.burnt && (
          <button
            onClick={() => dispatch({ type: "clear", plot: index })}
            className="flex-1 rounded-lg border border-moss-600 bg-moss-800 px-2 py-2 text-xs font-extrabold text-moss-300 transition-all hover:bg-moss-700 active:scale-95"
          >
            🧹 Clear tragedy
          </button>
        )}

        {plot.unlocked && ready && (
          <button
            onClick={() => dispatch({ type: "harvest", plot: index })}
            className="flex-1 animate-pulse rounded-lg border border-leaf-500/70 bg-leaf-500/25 px-2 py-2 text-xs font-extrabold text-leaf-300 shadow-[0_0_18px_-6px_#8fd14f] transition-all hover:bg-leaf-500/40 active:scale-95"
          >
            🧺 Harvest
          </button>
        )}
      </div>
    </div>
  );
}
