import type { Msg, Tone } from "../game/engine";
import { SproutIcon, VerifyIcon } from "./icons";

const TONE_STYLE: Record<Tone, string> = {
  info: "border-moss-600 bg-moss-800/80 text-moss-100",
  good: "border-leaf-500/45 bg-leaf-500/8 text-leaf-300",
  warn: "border-sun-500/45 bg-sun-500/8 text-sun-300",
  bad: "border-tomato-500/50 bg-tomato-500/8 text-tomato-400",
  night: "border-night-500/45 bg-night-500/8 text-night-300",
  sys: "border-moss-700 bg-moss-900/60 text-moss-400 italic",
};

export default function LogFeed({ msgs }: { msgs: Msg[] }) {
  return (
    <section className="panel overflow-hidden">
      {/* chat header */}
      <div className="flex items-center gap-2.5 border-b border-moss-700 px-3.5 py-2.5">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-b from-leaf-400 to-leaf-500 text-moss-950">
          <SproutIcon className="h-4.5 w-4.5" />
        </span>
        <div className="leading-tight">
          <p className="flex items-center gap-1 text-sm font-extrabold text-moss-100">
            HappyGrow Bot <VerifyIcon className="h-3.5 w-3.5" />
          </p>
          <p className="font-mono text-[10px] text-leaf-400">bot · online · replies in emoji</p>
        </div>
        <span className="ml-auto rounded-md border border-moss-700 bg-moss-850 px-2 py-0.5 font-mono text-[10px] text-moss-400">
          this is what the chat looks like
        </span>
      </div>

      {/* messages */}
      <div className="nice-scroll max-h-80 space-y-2 overflow-y-auto p-3">
        {msgs.map((m, i) => (
          <div key={m.id} className={`flex ${i === 0 ? "anim-msg" : ""}`}>
            <div className={`max-w-[92%] rounded-xl rounded-tl-sm border px-3 py-2 text-[13px] font-semibold leading-snug ${TONE_STYLE[m.tone]}`}>
              {m.text}
              <span className="ml-2 whitespace-nowrap font-mono text-[9px] font-normal opacity-50">d{m.day}</span>
            </div>
          </div>
        ))}
        {msgs.length === 0 && <p className="p-2 text-center text-xs italic text-moss-400">Silence. Even the bot is napping.</p>}
      </div>
    </section>
  );
}
