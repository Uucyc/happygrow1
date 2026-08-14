import { useMemo } from "react";
import { useGame } from "./game/useGame";
import Hud from "./components/Hud";
import Farm from "./components/Farm";
import FieldManual from "./components/FieldManual";
import SidePanel from "./components/SidePanel";
import LogFeed from "./components/LogFeed";
import Reveal from "./components/Reveal";
import { DesignLedger, Footer, SprintSection, SystemsSection, TechSection } from "./components/DocSections";
import { DropIcon, FlaskIcon, SproutIcon, StallIcon } from "./components/icons";

interface Mote {
  left: number;
  size: number;
  dur: number;
  delay: number;
  dx: number;
  po: number;
  color: string;
}

const MOTE_COLORS = ["#f5c34d", "#8fd14f", "#5fc6e8", "#e86fb4"];

function Backdrop() {
  const motes = useMemo<Mote[]>(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        left: (i * 53 + 11) % 100,
        size: 3 + ((i * 7) % 4),
        dur: 16 + ((i * 5) % 16),
        delay: -((i * 3.7) % 20),
        dx: ((i * 29) % 120) - 60,
        po: 0.18 + ((i * 13) % 30) / 100,
        color: MOTE_COLORS[i % MOTE_COLORS.length],
      })),
    []
  );

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
      {/* furrow lines + corner glows */}
      <div className="field-rows absolute inset-0" />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(700px 420px at 12% -6%, rgba(245,195,77,0.10), transparent 65%)," +
            "radial-gradient(640px 420px at 96% 12%, rgba(95,198,232,0.07), transparent 65%)," +
            "radial-gradient(760px 520px at 78% 108%, rgba(232,111,180,0.06), transparent 70%)," +
            "radial-gradient(900px 600px at 8% 100%, rgba(143,209,79,0.08), transparent 70%)",
        }}
      />
      {/* drifting seed-motes */}
      {motes.map((m, i) => (
        <span
          key={i}
          className="absolute bottom-[-4vh] rounded-full"
          style={{
            left: `${m.left}%`,
            width: m.size,
            height: m.size,
            background: m.color,
            boxShadow: `0 0 ${m.size * 3}px ${m.color}55`,
            opacity: 0,
            animation: `driftUp ${m.dur}s linear ${m.delay}s infinite`,
            ["--dx" as never]: `${m.dx}px`,
            ["--po" as never]: m.po,
          }}
        />
      ))}
    </div>
  );
}

const STEPS = [
  { icon: SproutIcon, title: "Plant", text: "Seeds cost coins. Giggleweed needs Lv 4." },
  { icon: DropIcon, title: "Water — once", text: "First sip is the big boost. Third makes a swamp." },
  { icon: FlaskIcon, title: "Feed lightly", text: "+22% yield… until the soil catches fire." },
  { icon: StallIcon, title: "Sell", text: "Day market is safe. The night stall pays. And watches." },
];

export default function App() {
  const { state, dispatch } = useGame();

  return (
    <div className="relative min-h-screen font-body text-moss-100">
      <Backdrop />
      <Hud state={state} />

      <main className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        {/* ============ OPENING: the patch itself ============ */}
        <section id="patch" className="scroll-mt-24 pb-6 pt-10 sm:pt-14">
          <div className="grid items-end gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            <Reveal>
              <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-leaf-400">
                Telegram bot game · Bot-API only · aiogram 3 + SQLite
              </p>
              <h1 className="font-display text-5xl font-bold leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
                <span className="text-leaf-300">Happy</span>
                <span className="text-sun-400">Grow</span>
                <SproutIcon className="anim-sway ml-2 inline-block h-10 w-10 align-baseline sm:h-12 sm:w-12" />
              </h1>
              <p className="mt-4 max-w-xl text-[15px] font-semibold leading-relaxed text-moss-300">
                A cozy farming RPG that lives <em className="text-moss-100">entirely inside a Telegram chat</em> — plant, water,
                over-fertilize, apologize to the soil, ride out the seasons, hire unionized hens, and maybe slip behind the night
                stall. This page is the design brief, <span className="text-leaf-300">and it's playable</span> — every locked rule
                and every deeper system runs for real in the patch below.
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {[
                  ["⚡ no energy bar", "border-moss-600 text-moss-300"],
                  ["💧 watering curve", "border-aqua-500/50 text-aqua-300"],
                  ["🧪 burn risk", "border-ember-500/50 text-ember-400"],
                  ["🌦️ seasons & weather", "border-sun-500/50 text-sun-300"],
                  ["🐔 coop + 🛖 shed", "border-ember-500/50 text-ember-400"],
                  ["⭐ town reputation", "border-sun-500/50 text-sun-300"],
                  ["🌙 comedic night stall", "border-night-500/50 text-night-300"],
                ].map(([label, tone]) => (
                  <span key={label} className={`rounded-md border bg-moss-900/70 px-2.5 py-1 font-mono text-[11px] font-semibold ${tone}`}>
                    {label}
                  </span>
                ))}
              </div>
            </Reveal>

            <Reveal delay={140}>
              <div className="anim-wobble panel p-4">
                <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-widest text-moss-400">How a session plays</p>
                <ol className="grid grid-cols-2 gap-2.5">
                  {STEPS.map((s, i) => (
                    <li key={s.title} className="group flex items-start gap-2.5 rounded-lg border border-moss-700 bg-moss-850 p-2.5 transition-all hover:-translate-y-0.5 hover:border-leaf-500/50">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-moss-900 text-leaf-400 transition-colors group-hover:text-sun-400">
                        <s.icon className="h-4.5 w-4.5" />
                      </span>
                      <span>
                        <span className="block font-display text-[13px] font-semibold leading-tight text-moss-100">
                          {i + 1}. {s.title}
                        </span>
                        <span className="block text-[11px] leading-snug text-moss-400">{s.text}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </Reveal>
          </div>

          {/* the farm + side rail */}
          <div className="mt-8 grid items-start gap-5 lg:grid-cols-[1fr_390px]">
            <Reveal delay={80}>
              <Farm state={state} dispatch={dispatch} />
            </Reveal>
            <div className="space-y-5">
              <Reveal delay={160}>
                <SidePanel state={state} dispatch={dispatch} />
              </Reveal>
              <Reveal delay={220}>
                <LogFeed msgs={state.msgs} />
              </Reveal>
            </div>
          </div>

          <FieldManual />
        </section>

        {/* ============ DOC SECTIONS ============ */}
        <DesignLedger />
        <SystemsSection state={state} />
        <TechSection />
        <SprintSection />
      </main>

      <div className="relative z-10">
        <Footer dispatch={dispatch} />
      </div>

      {/* toast */}
      {state.toast && (
        <div key={state.toast.id} className="pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
          <div
            className={`anim-toast flex items-center gap-2.5 rounded-xl border px-4 py-3 font-display text-sm font-semibold shadow-2xl backdrop-blur-md ${
              state.toast.tone === "good"
                ? "border-leaf-500/60 bg-moss-850/95 text-leaf-300 shadow-leaf-500/20"
                : state.toast.tone === "night"
                  ? "border-night-500/60 bg-moss-850/95 text-night-300 shadow-night-500/20"
                  : "border-sun-500/60 bg-moss-850/95 text-sun-300 shadow-sun-500/20"
            }`}
          >
            {state.toast.text}
          </div>
        </div>
      )}
    </div>
  );
}
