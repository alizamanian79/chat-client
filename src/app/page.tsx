"use client";

import { useEffect, useState } from "react";
import ChatRoom from "@/components/ChatRoom";
import LoginForm from "@/components/LoginForm";
import { restoreSession } from "@/lib/auth";
import { useChatStore } from "@/store/chatStore";

export default function Home() {
  const username = useChatStore((s) => s.username);
  const login = useChatStore((s) => s.login);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = restoreSession();
    if (saved) login(saved);
    setReady(true);
  }, [login]);

  if (!ready) return null;
  return username ? <ChatRoom username={username} /> : <LoginForm />;
}