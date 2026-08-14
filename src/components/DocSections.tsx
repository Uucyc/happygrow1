import type { Action } from "../game/engine";
import { wipeSave } from "../game/engine";
import Reveal from "./Reveal";
import { BoltOffIcon, CalendarIcon, ChipIcon, DropIcon, FlameIcon, MoonIcon, ScrollIcon, SproutIcon, StallIcon } from "./icons";

/* ------------------------------------------------ shared bits */

const SectionHead = ({ kicker, title, blurb }: { kicker: string; title: React.ReactNode; blurb: string }) => (
  <div className="mb-8 max-w-2xl">
    <p className="mb-2 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-leaf-400">{kicker}</p>
    <h2 className="font-display text-3xl font-semibold leading-tight text-moss-100 sm:text-4xl">{title}</h2>
    <p className="mt-3 text-[15px] leading-relaxed text-moss-300">{blurb}</p>
  </div>
);

const RuleBar = ({ label, bar, pct, chip, tone, note }: { label: string; bar: string; pct: number; chip: string; tone: string; note: string }) => (
  <li className="grid grid-cols-[110px_1fr_auto] items-center gap-3 sm:grid-cols-[150px_1fr_auto]">
    <span className="text-[13px] font-extrabold text-moss-100">{label}</span>
    <div>
      <div className="h-2.5 overflow-hidden rounded-full bg-moss-950/70">
        <span className={`block h-full rounded-full ${bar}`} style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-1 text-[11px] italic text-moss-400">{note}</p>
    </div>
    <span className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold ${tone}`}>{chip}</span>
  </li>
);

/* ------------------------------------------------ DESIGN LEDGER */

export function DesignLedger() {
  return (
    <section id="design" className="scroll-mt-24 py-20">
      <Reveal>
        <SectionHead
          kicker="§1 · locked decisions"
          title={<>The design ledger, <span className="text-sun-400">carved in bark</span></>}
          blurb="These rules are frozen for the MVP. The prototype at the top of this page runs them exactly as written — go flood a plot and see what happens."
        />
      </Reveal>

      <div className="grid gap-4 lg:grid-cols-12">
        {/* ENERGY — the big locked statement */}
        <Reveal className="lg:col-span-5" delay={60}>
          <div className="panel relative h-full overflow-hidden p-6">
            <span className="pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full bg-sun-400/10 blur-2xl" aria-hidden />
            <div className="mb-3 flex items-center gap-2 text-moss-400">
              <BoltOffIcon className="h-6 w-6" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-widest">Decision 01 — Energy</span>
            </div>
            <p className="font-display text-5xl font-bold leading-none text-moss-100 sm:text-6xl">
              Energy:
              <br />
              <span className="text-tomato-400 line-through decoration-4 decoration-tomato-400/60">a system</span>{" "}
              <span className="text-leaf-300">none.</span>
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-moss-300">
              No batteries, no “wait 4 hours to touch a carrot”. Engagement comes from <strong className="text-moss-100">timers</strong>,{" "}
              <strong className="text-moss-100">care mechanics</strong>, <strong className="text-moss-100">economy</strong>,{" "}
              <strong className="text-moss-100">risk</strong> and <strong className="text-moss-100">progression</strong> — the way good idle-adjacent games do it.
            </p>
            <div className="mt-5 flex flex-wrap gap-1.5">
              {["cozy", "funny", "lightly realistic", "RPG-ish", "slightly idle-ish"].map((t) => (
                <span key={t} className="rounded-md border border-moss-600 bg-moss-850 px-2 py-1 font-mono text-[11px] font-semibold text-moss-300 transition-colors hover:border-leaf-500/60 hover:text-leaf-300">
                  {t}
                </span>
              ))}
            </div>
          </div>
        </Reveal>

        {/* WATERING rules */}
        <Reveal className="lg:col-span-7" delay={120}>
          <div className="panel h-full p-6">
            <div className="mb-4 flex items-center gap-2 text-moss-400">
              <DropIcon className="h-6 w-6" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-widest">Decision 02 — Watering curve</span>
            </div>
            <ul className="space-y-3.5">
              <RuleBar label="Never watered" bar="bg-moss-400" pct={60} chip="yield ×0.6" tone="border-moss-600 text-moss-300" note="The crop survives on spite and humidity." />
              <RuleBar label="1st watering" bar="bg-leaf-400" pct={95} chip="growth +35%" tone="border-leaf-500/50 text-leaf-300" note="The important one. Roots drink deep." />
              <RuleBar label="2nd watering" bar="bg-leaf-500/80" pct={70} chip="growth +12%" tone="border-leaf-500/40 text-leaf-400" note="Nice. Diminishing returns, like applause." />
              <RuleBar label="3rd watering" bar="bg-aqua-400" pct={45} chip="OVERWATERED" tone="border-aqua-500/50 text-aqua-300" note="Plot becomes a bog. Growth and yield take a hit." />
              <RuleBar label="4th and beyond" bar="bg-aqua-500" pct={30} chip="it worsens" tone="border-aqua-500/40 text-aqua-400" note="The fish are moving in. Penalty deepens per splash." />
            </ul>
          </div>
        </Reveal>

        {/* FERTILIZER risk */}
        <Reveal className="lg:col-span-7" delay={80}>
          <div className="panel h-full p-6">
            <div className="mb-4 flex items-center gap-2 text-moss-400">
              <FlameIcon className="h-6 w-6" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-widest">Decision 03 — Fertilizer burn</span>
            </div>
            <ul className="space-y-3.5">
              <RuleBar label="Dose 0 → 1" bar="bg-leaf-400" pct={85} chip="yield +22%" tone="border-leaf-500/50 text-leaf-300" note="A little is good. The crop flexes quietly." />
              <RuleBar label="Dose 1 → 2" bar="bg-gradient-to-r from-leaf-400 to-ember-400" pct={65} chip="35% burn" tone="border-ember-500/50 text-ember-400" note="The soil crackles. Greed enters the chat." />
              <RuleBar label="Dose 2 → 3" bar="bg-gradient-to-r from-ember-400 to-tomato-400" pct={100} chip="100% burn" tone="border-tomato-500/50 text-tomato-400" note="Guaranteed campfire. The player learns, like real life." />
            </ul>
            <p className="mt-4 rounded-lg border border-dashed border-moss-600 px-3 py-2 text-[12px] italic text-moss-300">
              Design intent: over-fertilizing warns first, then punishes. Burnt plots can be cleared — failure is tuition, not a wall.
            </p>
          </div>
        </Reveal>

        {/* CONTENT RULES */}
        <Reveal className="lg:col-span-5" delay={140}>
          <div className="panel-night relative h-full overflow-hidden p-6">
            <span className="pointer-events-none absolute -left-10 -bottom-10 h-44 w-44 rounded-full bg-night-500/15 blur-2xl" aria-hidden />
            <div className="mb-3 flex items-center gap-2 text-night-300">
              <MoonIcon className="h-6 w-6" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-night-300/80">Decision 04 — The night stall</span>
            </div>
            <p className="font-display text-2xl font-semibold leading-snug text-moss-100">
              Important, risky, fictional — and <span className="text-night-300">funny, not dark</span>.
            </p>
            <ul className="mt-4 space-y-2 text-[13px] font-semibold text-moss-200">
              <li className="flex gap-2"><span className="text-night-300">→</span> Every “cannabis-like” crop is a fictional strain of a fictional country (hi, Republic of Loam).</li>
              <li className="flex gap-2"><span className="text-night-300">→</span> No real cultivation instructions, no illegal advice, no use guidance. Ever.</li>
              <li className="flex gap-2"><span className="text-night-300">→</span> Risk = comedic confiscation by Inspector Fig on a slow bicycle, not crime drama.</li>
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------ TECH */

const TREE = `happygrow-bot/
├── main.py
├── requirements.txt
├── .env.example
├── .gitignore
└── README.md`;

const FLOW = [
  { t: "Player taps an inline button", d: "“💧 Water plot #3” — Telegram delivers a callback_query." },
  { t: "aiogram 3 handler catches it", d: "Answered fast; the bot edits the message instead of spamming new ones." },
  { t: "aiosqlite transaction", d: "Plot state, counters and wallet updated atomically in SQLite." },
  { t: "Growth timers do the math", d: "Watering curve + burn odds applied exactly like the prototype above." },
  { t: "Reply with emoji feedback", d: "Edited message, reply keyboard, and a joke. Always a joke." },
];

export function TechSection() {
  return (
    <section id="tech" className="scroll-mt-24 border-y border-moss-800 bg-moss-900/40 py-20">
      <Reveal>
        <SectionHead
          kicker="§2 · under the hood"
          title={<>Boring stack, <span className="text-leaf-300">deliberately</span></>}
          blurb="A Telegram bot needs exactly three things to be great: fast handlers, a durable little database, and personality. The stack stays tiny until players say otherwise."
        />
      </Reveal>

      <div className="grid gap-4 lg:grid-cols-12">
        <Reveal className="lg:col-span-5" delay={60}>
          <div className="panel h-full p-6">
            <div className="mb-4 flex items-center gap-2 text-moss-400">
              <ChipIcon className="h-6 w-6" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-widest">Stack & files</span>
            </div>
            <div className="mb-4 flex flex-wrap gap-1.5">
              {[
                ["Python 3.11+", "border-leaf-500/50 text-leaf-300"],
                ["aiogram ≥ 3.4", "border-aqua-500/50 text-aqua-300"],
                ["aiosqlite ≥ 0.19", "border-sun-500/50 text-sun-300"],
                ["SQLite (MVP)", "border-moss-600 text-moss-300"],
                ["PostgreSQL (later)", "border-moss-600 text-moss-400"],
                ["Oracle Always-Free VPS", "border-ember-500/50 text-ember-400"],
              ].map(([label, tone]) => (
                <span key={label} className={`rounded-md border bg-moss-850 px-2 py-1 font-mono text-[11px] font-semibold ${tone}`}>
                  {label}
                </span>
              ))}
            </div>

            <div className="space-y-3">
              <div>
                <p className="mb-1.5 font-mono text-[11px] font-semibold text-moss-400">requirements.txt</p>
                <pre className="overflow-x-auto rounded-lg border border-moss-700 bg-moss-950/80 p-3.5 font-mono text-[12.5px] leading-relaxed text-leaf-300">
{`aiogram>=3.4.0
aiosqlite>=0.19.0`}
                </pre>
              </div>
              <div>
                <p className="mb-1.5 font-mono text-[11px] font-semibold text-moss-400">project tree</p>
                <pre className="overflow-x-auto rounded-lg border border-moss-700 bg-moss-950/80 p-3.5 font-mono text-[12.5px] leading-relaxed text-moss-200">{TREE}</pre>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal className="lg:col-span-7" delay={120}>
          <div className="flex h-full flex-col gap-4">
            <div className="panel p-6">
              <div className="mb-4 flex items-center gap-2 text-moss-400">
                <StallIcon className="h-6 w-6" />
                <span className="font-mono text-[11px] font-semibold uppercase tracking-widest">Anatomy of one move</span>
              </div>
              <ol className="space-y-0">
                {FLOW.map((f, i) => (
                  <li key={f.t} className="relative flex gap-4 pb-5 last:pb-0">
                    {i < FLOW.length - 1 && <span className="absolute left-[15px] top-8 h-full w-px bg-moss-700" aria-hidden />}
                    <span className="z-10 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-leaf-500/50 bg-moss-800 font-display text-sm font-semibold text-leaf-300">
                      {i + 1}
                    </span>
                    <div className="pt-1">
                      <p className="text-sm font-extrabold text-moss-100">{f.t}</p>
                      <p className="text-[12.5px] text-moss-400">{f.d}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="panel flex flex-1 flex-col justify-center p-6">
              <div className="mb-3 flex items-center gap-2 text-moss-400">
                <CalendarIcon className="h-6 w-6" />
                <span className="font-mono text-[11px] font-semibold uppercase tracking-widest">Hosting path</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 font-mono text-[12px] font-semibold">
                <span className="rounded-lg border border-leaf-500/50 bg-leaf-500/10 px-3 py-2 text-leaf-300">local dev</span>
                <span className="text-moss-500">→</span>
                <span className="rounded-lg border border-sun-500/50 bg-sun-500/10 px-3 py-2 text-sun-300">free VPS · Oracle Always Free</span>
                <span className="text-moss-500">→</span>
                <span className="rounded-lg border border-aqua-500/50 bg-aqua-500/10 px-3 py-2 text-aqua-300">PostgreSQL, when players demand it</span>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------ SPRINTS */

const SPRINTS = [
  {
    tag: "S1 · in the oven now", tone: "border-leaf-500/60 text-leaf-300 bg-leaf-500/10",
    title: "Core loop",
    items: ["Plant / water / fertilize / harvest", "SQLite player & plot tables", "Reply-keyboard main menu", "Growth timers + first-watering boost"],
  },
  {
    tag: "S2 · sketched", tone: "border-sun-500/60 text-sun-300 bg-sun-500/10",
    title: "Economy & expansion",
    items: ["Wobbling market prices", "Plot unlocks + XP levels", "Town Ledger quests", "Satchel & sell flows"],
  },
  {
    tag: "S3 · planned", tone: "border-night-500/60 text-night-300 bg-night-500/10",
    title: "Night stall & reputation",
    items: ["Fictional-strain deals + heat meter", "Inspector Fig confiscation comedy", "Reputations that actually matter", "Quest chains with consequences"],
  },
  {
    tag: "S4 · daydreaming", tone: "border-aqua-500/60 text-aqua-300 bg-aqua-500/10",
    title: "Seasons & critters",
    items: ["Seasons shift growth rates", "Weather events (frost! heatwave!)", "Animals & processing (jam economy)", "Optional images, if the VPS behaves"],
  },
];

export function SprintSection() {
  return (
    <section id="sprints" className="scroll-mt-24 py-20">
      <Reveal>
        <SectionHead
          kicker="§3 · dev plan"
          title={<>Small sprints, <span className="text-aqua-300">shippable slices</span></>}
          blurb="Each sprint ends with a bot you can actually talk to. The prototype on this page is a playable spec for Sprints 1–2."
        />
      </Reveal>

      <div className="grid gap-4 md:grid-cols-2">
        {SPRINTS.map((s, i) => (
          <Reveal key={s.tag} delay={i * 90} className={i % 2 === 1 ? "md:translate-y-6" : ""}>
            <div className="panel group h-full p-6 transition-all duration-300 hover:-translate-y-1 hover:border-leaf-500/40">
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className={`rounded-md border px-2.5 py-1 font-mono text-[11px] font-bold ${s.tone}`}>{s.tag}</span>
                <span className="font-display text-3xl font-bold text-moss-700 transition-colors duration-300 group-hover:text-moss-500">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="font-display text-2xl font-semibold text-moss-100">{s.title}</h3>
              <ul className="mt-3 space-y-1.5">
                {s.items.map((it) => (
                  <li key={it} className="flex items-start gap-2 text-[13.5px] font-semibold text-moss-300">
                    <SproutIcon className="mt-0.5 h-4 w-4 shrink-0 text-leaf-500/70" />
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------ FOOTER */

export function Footer({ dispatch }: { dispatch: React.Dispatch<Action> }) {
  return (
    <footer className="border-t border-moss-800 bg-moss-900/50 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal>
          <div className="panel mb-8 flex flex-col items-start gap-4 border-moss-600 p-6 sm:flex-row sm:items-center">
            <ScrollIcon className="h-8 w-8 shrink-0 text-sun-400" />
            <p className="max-w-3xl text-[13px] leading-relaxed text-moss-300">
              <strong className="text-moss-100">HappyGrow</strong> is a fictional farming simulation. All crops, strains, markets, and locations are
              imaginary. No real-world cultivation, drug use, or illegal activity is encouraged or explained.
            </p>
            <button
              onClick={() => {
                wipeSave();
                dispatch({ type: "reset" });
              }}
              className="shrink-0 rounded-lg border border-tomato-500/60 bg-tomato-500/10 px-4 py-2 font-mono text-xs font-bold text-tomato-400 transition-all hover:bg-tomato-500/25 active:scale-95 sm:ml-auto"
            >
              🔥 Burn the save & restart
            </button>
          </div>
        </Reveal>

        <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="flex items-center gap-2 font-display text-sm font-semibold text-moss-300">
            <SproutIcon className="h-4.5 w-4.5" /> HappyGrow · grown in the Republic of Loam 🌿
          </p>
          <p className="font-mono text-[11px] text-moss-500">
            interactive design brief · bot-api only · no carrots were overwatered in the making of this page (some were)
          </p>
        </div>
      </div>
    </footer>
  );
}
