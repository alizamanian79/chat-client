import { create } from "zustand";
import { MAX_MESSAGES } from "@/lib/config";
import type { ChatMessage, ConnectionStatus, UiMessage } from "@/lib/types";

interface ChatState {
  username: string | null;
  status: ConnectionStatus;
  messages: UiMessage[];
  login: (name: string) => void;
  logout: () => void;
  setStatus: (s: ConnectionStatus) => void;
  addMessage: (m: ChatMessage) => void;
}

let counter = 0;

export const useChatStore = create<ChatState>((set) => ({
  username: null,
  status: "idle",
  messages: [],
  login: (name) => set({ username: name, messages: [], status: "connecting" }),
  logout: () => set({ username: null, messages: [], status: "idle" }),
  setStatus: (status) => set({ status }),
  addMessage: (m) =>
    set((s) => ({
      messages: [
        ...s.messages,
        { ...m, id: `${Date.now()}-${counter++}`, receivedAt: Date.now() },
      ].slice(-MAX_MESSAGES),
    })),
}));
