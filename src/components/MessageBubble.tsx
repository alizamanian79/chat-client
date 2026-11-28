import { avatarTone, initial } from "@/lib/avatar";
import type { UiMessage } from "@/lib/types";

const time = (ts: number) =>
  new Date(ts).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" });

export default function MessageBubble({ msg, mine }: { msg: UiMessage; mine: boolean }) {
  if (msg.type !== "CHAT") {
    const text = msg.type === "JOIN" ? "به گفتگو پیوست" : "گفتگو را ترک کرد";
    return (
      <div className="my-1 text-center text-xs text-ink/55">
        <span dir="auto" className="font-medium">
          {msg.sender}
        </span>{" "}
        {text}
      </div>
    );
  }

  const tone = avatarTone(msg.sender);

  return (
    <div className={`flex items-end gap-2 motion-safe:animate-pop ${mine ? "flex-row" : "flex-row-reverse"}`}>
      <div
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold"
        style={{ background: tone.bg, color: tone.fg }}
        aria-hidden
      >
        {initial(msg.sender)}
      </div>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-2.5 sm:max-w-[70%] ${
          mine ? "rounded-br-md bg-teal text-white" : "rounded-bl-md bg-white text-ink"
        }`}
      >
        {!mine && (
          <div dir="auto" className="mb-0.5 text-xs font-bold" style={{ color: tone.fg }}>
            {msg.sender}
          </div>
        )}
        <p dir="auto" className="whitespace-pre-wrap break-words text-[15px] leading-7">
          {msg.content}
        </p>
        <div className={`mt-0.5 text-[11px] ${mine ? "text-white/65" : "text-ink/45"}`}>
          {time(msg.receivedAt)}
        </div>
      </div>
    </div>
  );
}
