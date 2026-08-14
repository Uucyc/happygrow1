import { REP_TIERS, repTierOf, SEASONS, seasonForDay, TICKS_PER_DAY, WEATHERS, xpNeed, type GameState } from "../game/engine";
import { useCountUp } from "../game/useGame";
import { BoltOffIcon, CoinIcon, SproutIcon } from "./icons";

const NAV = [
  { href: "#patch", label: "The Patch" },
  { href: "#manual", label: "Field Manual" },
  { href: "#design", label: "Design Ledger" },
  { href: "#systems", label: "Deeper Systems" },
  { href: "#tech", label: "Under the Hood" },
  { href: "#sprints", label: "Sprints" },
];

export default function Hud({ state }: { state: GameState }) {
  const coins = useCountUp(state.coins);
  const pct = Math.min(100, Math.round((state.xpInto / xpNeed(state.level)) * 100));
  const isDay = state.tick % TICKS_PER_DAY < TICKS_PER_DAY / 2;
  const season = SEASONS[seasonForDay(state.day)];
  const weather = WEATHERS[state.weather];
  const tier = repTierOf(state.rep);
  const nextTier = REP_TIERS.find((t) => t.min > state.rep);

  return (
    <header className="sticky top-0 z-40 border-b border-moss-700/70 bg-moss-950/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5 sm:px-6">
        <a href="#patch" className="group flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl border border-leaf-500/40 bg-moss-800 shadow-[0_0_18px_-6px_#8fd14f88] transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105">
            <SproutIcon className="h-5.5 w-5.5" />
          </span>
          <span className="font-display text-xl font-semibold tracking-tight text-moss-100">
            Happy<span className="text-sun-400">Grow</span>
          </span>
        </a>

        <nav className="ml-6 hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <a
              key={n.href}
              href={n.href}
              className="rounded-lg px-2.5 py-1.5 text-sm font-bold text-moss-300 transition-colors hover:bg-moss-800 hover:text-moss-100"
            >
              {n.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-2.5">
          {/* day + season + weather */}
          <span
            className="hidden items-center gap-1.5 rounded-lg border border-moss-700 bg-moss-850 px-2.5 py-1.5 text-xs font-bold text-moss-200 md:flex"
            title={`${season.name}: ${season.blurb} · Weather: ${weather.name} (growth ×${weather.growth.toFixed(2)})`}
          >
            <span className="text-base leading-none">{isDay ? "☀️" : "🌙"}</span>
            Day {state.day}
            <span className="text-moss-500">·</span>
            <span className="text-sm leading-none">{season.emoji}</span>
            <span className="text-sm leading-none">{weather.emoji}</span>
          </span>

          {/* reputation */}
          <span
            className="hidden items-center gap-1.5 rounded-lg border border-sun-500/30 bg-moss-850 px-2.5 py-1.5 text-xs font-bold text-moss-200 xl:flex"
            title={nextTier ? `Rep ${state.rep}/100 · next tier “${nextTier.name}” at ${nextTier.min} (prices ×${nextTier.priceBonus.toFixed(2)})` : `Rep maxed — “${tier.name}”`}
          >
            ⭐
            <span className="text-sun-300">{tier.name}</span>
            <span className="block h-2 w-14 overflow-hidden rounded-full border border-moss-700 bg-moss-900">
              <span className="block h-full rounded-full bg-gradient-to-r from-sun-500 to-sun-300 transition-all duration-500" style={{ width: `${state.rep}%` }} />
            </span>
          </span>

          {/* coop */}
          {(state.hens > 0 || state.eggs > 0) && (
            <span
              className="hidden items-center gap-1 rounded-lg border border-moss-700 bg-moss-850 px-2 py-1.5 font-mono text-xs font-bold text-moss-200 sm:flex"
              title={`${state.hens} hen(s), ${state.eggs} egg(s) in the coop`}
            >
              🐔{state.hens} <span className="text-moss-500">·</span> 🥚{state.eggs}
            </span>
          )}

          {/* locked decision: no energy */}
          <span
            className="hidden items-center gap-1.5 rounded-lg border border-moss-700 bg-moss-850 px-2 py-1.5 text-xs font-bold text-moss-300 line-through decoration-tomato-400/70 decoration-2 2xl:flex"
            title="Locked decision: HappyGrow has NO energy system. Timers, care and greed do the work."
          >
            <BoltOffIcon className="h-4 w-4" />
            Energy ∞
          </span>

          <span className="flex items-center gap-1.5 rounded-lg border border-sun-500/40 bg-moss-850 px-2.5 py-1.5 shadow-[0_0_16px_-8px_#f5c34d]">
            <CoinIcon className="h-4.5 w-4.5" />
            <span className="font-display text-sm font-semibold tabular-nums text-sun-300">{coins.toLocaleString()}</span>
          </span>

          <div className="hidden items-center gap-2 sm:flex" title={`${state.xpInto}/${xpNeed(state.level)} XP to level ${state.level + 1}`}>
            <span className="font-display text-xs font-semibold text-leaf-300">Lv {state.level}</span>
            <span className="block h-2.5 w-16 overflow-hidden rounded-full border border-moss-700 bg-moss-900">
              <span className="xp-shimmer block h-full rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
