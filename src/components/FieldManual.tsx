import Reveal from "./Reveal";

const LOOP = [
  { k: "1", e: "🌱", t: "Plant", d: "Tap a dirt plot, pick a seed. Carrots are 10🪙 and never judge you." },
  { k: "2", e: "💧", t: "Water — once", d: "The first sip is the +35% boost. The third splash makes a swamp. There is no fourth joy." },
  { k: "3", e: "🧪", t: "Feed… maybe", d: "Dose 1: +22% yield. Dose 2: coin flip. Dose 3: campfire. The button even warns you." },
  { k: "4", e: "⏳", t: "Wait (a little)", d: "45s–2½min per crop. Rain waters bone-dry plots for you. The hens lay either way." },
  { k: "5", e: "🧺", t: "Harvest & sell", d: "🏪 Day market is safe. 🌙 Night stall pays 4×… and Inspector Fig is always nearby." },
  { k: "6", e: "⭐", t: "Climb", d: "XP unlocks Tomato → Sunflower → Giggleweed. Coins buy plots, hens, and the jam economy." },
];

const CHALLENGES = [
  ["Flood a carrot on purpose", "Water it three times and compare the skinny harvest to a well-tended one."],
  ["Commit fertilizer arson", "Hit “🔥 Final dose” and watch a whole crop become 6🪙 of mulch."],
  ["Push your luck at the stall", "Sell Giggleweed until heat hits 4+, then try the whole sack."],
  ["Hire a hen and walk away", "Close the tab for a minute. Eggs accrue offline — that's the idle promise."],
  ["Become a Local Legend", "Stack reputation to 100 for ×1.20 market prices and a softer Inspector."],
];

export default function FieldManual() {
  return (
    <section id="manual" className="mt-10 scroll-mt-24">
      <Reveal>
        <div className="panel relative overflow-hidden p-6 sm:p-8">
          <span className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-sun-400/10 blur-3xl" aria-hidden />
          <span
            className="pointer-events-none absolute right-6 top-5 rotate-6 select-none rounded-md border-2 border-dashed border-sun-500/50 px-3 py-1 font-display text-xs font-bold uppercase tracking-[0.22em] text-sun-400/80"
            aria-hidden
          >
            Field manual
          </span>

          <h2 className="font-display text-2xl font-semibold text-moss-100 sm:text-3xl">
            How to play <span className="text-leaf-300">(the whole loop in 90 seconds)</span>
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-moss-300">
            This prototype <em className="text-moss-100">is</em> the spec: every button here is a Telegram inline button in disguise,
            and the log on the right is exactly what the bot would send you. No energy bar — the only timer is your patience, and the hens don't respect it.
          </p>

          <div className="mt-6 grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
            {/* the loop */}
            <ol className="grid gap-2.5 sm:grid-cols-2">
              {LOOP.map((s) => (
                <li
                  key={s.k}
                  className="group flex items-start gap-3 rounded-xl border border-moss-700 bg-moss-850 p-3.5 transition-all duration-300 hover:-translate-y-1 hover:border-sun-500/60 hover:shadow-[0_14px_30px_-16px_rgba(245,195,77,0.5)]"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-moss-600 bg-moss-900 font-display text-sm font-bold text-sun-300 transition-colors group-hover:border-sun-500/60">
                    {s.k}
                  </span>
                  <span>
                    <span className="flex items-center gap-1.5 font-display text-[15px] font-semibold text-moss-100">
                      <span className="text-lg leading-none">{s.e}</span> {s.t}
                    </span>
                    <span className="mt-0.5 block text-[12px] leading-snug text-moss-400">{s.d}</span>
                  </span>
                </li>
              ))}
            </ol>

            {/* first-day challenges */}
            <div className="rounded-xl border border-dashed border-moss-600 bg-moss-900/50 p-4">
              <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-leaf-400">
                First-day challenges
              </p>
              <ul className="space-y-2.5">
                {CHALLENGES.map(([t, d]) => (
                  <li key={t} className="group flex items-start gap-2.5">
                    <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded border-2 border-moss-500 transition-all duration-300 group-hover:scale-110 group-hover:border-leaf-400 group-hover:bg-leaf-500/20" />
                    <span>
                      <span className="block text-[13px] font-extrabold text-moss-100 transition-colors group-hover:text-leaf-300">{t}</span>
                      <span className="block text-[11.5px] leading-snug text-moss-400">{d}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 border-t border-moss-700 pt-3 font-mono text-[10.5px] italic leading-relaxed text-moss-500">
                progress auto-saves to your browser · “🔥 Burn the save” lives in the footer
              </p>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
