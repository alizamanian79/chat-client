"use client";

import { useEffect, useRef } from "react";
import type { UiMessage } from "@/lib/types";
import MessageBubble from "./MessageBubble";

export default function MessageList({
  messages,
  username,
}: {
  messages: UiMessage[];
  username: string;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const stick = useRef(true);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const last = messages[messages.length - 1];
    if (stick.current || last?.sender === username) {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
  }, [messages, username]);

  return (
    <div
      ref={scroller}
      onScroll={(e) => {
        const el = e.currentTarget;
        stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
      }}
      className="flex-1 space-y-3 overflow-y-auto px-3 py-4 sm:px-6"
      aria-live="polite"
    >
      {messages.length === 0 ? (
        <p className="mt-16 text-center text-sm text-ink/55">
          هنوز پیامی نیست. اولین پیام را بفرست.
        </p>
      ) : (
        messages.map((m) => <MessageBubble key={m.id} msg={m} mine={m.sender === username} />)
      )}
    </div>
  );
}
