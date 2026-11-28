"use client";

import { clearToken } from "@/lib/auth";
import { useChatSocket } from "@/hooks/useChatSocket";
import { useChatStore } from "@/store/chatStore";
import ConnectionBadge from "./ConnectionBadge";
import MessageInput from "./MessageInput";
import MessageList from "./MessageList";

export default function ChatRoom({ username }: { username: string }) {
  const { sendMessage } = useChatSocket(username);
  const messages = useChatStore((s) => s.messages);
  const status = useChatStore((s) => s.status);
  const logout = useChatStore((s) => s.logout);

  return (
    <main className="mx-auto flex h-[100dvh] w-full max-w-3xl flex-col bg-paper sm:border-x sm:border-ink/10">
      <header className="flex items-center justify-between gap-3 border-b border-ink/10 bg-white px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6">
        <div className="min-w-0">
          <h1 className="text-lg font-bold">گفتگوی عمومی</h1>
          <ConnectionBadge status={status} />
        </div>
        <div className="flex items-center gap-3">
          <span dir="auto" className="hidden max-w-[10rem] truncate text-sm text-ink/70 sm:block">
            {username}
          </span>
          <button
            onClick={() => { clearToken(); logout(); }}
            className="rounded-full border border-ink/15 px-4 py-1.5 text-sm transition hover:bg-teal-soft"
          >
            خروج
          </button>
        </div>
      </header>

      <MessageList messages={messages} username={username} />
      <MessageInput onSend={sendMessage} disabled={status !== "connected"} />
    </main>
  );
}
