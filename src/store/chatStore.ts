
import { create } from "zustand";
import { MAX_MESSAGES } from "@/lib/config";
import type {
  ChatMessage,
  ConnectionStatus,
  UiMessage,
} from "@/lib/types";

interface ChatState {
  username: string | null;
  roomId: string | null;

  status: ConnectionStatus;
  messages: UiMessage[];

  login: (name: string, roomId?: string) => void;
  logout: () => void;

  setRoomId: (roomId: string) => void;
  setStatus: (status: ConnectionStatus) => void;
  addMessage: (message: ChatMessage) => void;
}

let counter = 0;

export const useChatStore = create<ChatState>((set) => ({
  username: null,
  roomId: null,

  status: "idle",
  messages: [],

  login: (name, roomId = "general") =>
    set({
      username: name,
      roomId,
      messages: [],
      status: "connecting",
    }),

  logout: () =>
    set({
      username: null,
      roomId: null,
      messages: [],
      status: "idle",
    }),

  setRoomId: (roomId) =>
    set({
      roomId,
      messages: [],
    }),

  setStatus: (status) =>
    set({ status }),

  addMessage: (message) =>
    set((state) => ({
      messages: [
        ...state.messages,
        {
          ...message,
          id: `${Date.now()}-${counter++}`,
          receivedAt: Date.now(),
        },
      ].slice(-MAX_MESSAGES),
    })),
}));
