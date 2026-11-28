"use client";

import { useState } from "react";
import { MAX_MESSAGE_LENGTH } from "@/lib/config";

export default function MessageInput({
  onSend,
  disabled,
}: {
  onSend: (text: string) => boolean;
  disabled: boolean;
}) {
  const [text, setText] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = text.trim();
    if (!value || disabled) return;
    if (onSend(value)) setText("");
  };

  return (
    <form
      onSubmit={submit}
      className="flex items-center gap-2 border-t border-ink/10 bg-white px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6"
    >
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={MAX_MESSAGE_LENGTH}
        dir="auto"
        placeholder={disabled ? "در انتظار اتصال…" : "پیام خود را بنویس"}
        aria-label="متن پیام"
        className="min-w-0 flex-1 rounded-full border border-ink/15 bg-paper/60 px-5 py-3 text-[15px] outline-none transition focus:border-teal focus:bg-white"
      />
      <button
        type="submit"
        disabled={disabled || !text.trim()}
        className="shrink-0 rounded-full bg-amber px-6 py-3 text-sm font-bold text-ink transition hover:bg-amber-deep disabled:cursor-not-allowed disabled:opacity-40"
      >
        ارسال
      </button>
    </form>
  );
}
