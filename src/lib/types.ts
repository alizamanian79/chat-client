export type MessageType = "CHAT" | "JOIN" | "LEAVE";

export interface ChatMessage {
  content?: string | null;
  sender?: string;
  roomId: string;
  type: MessageType;
}

export interface UiMessage extends ChatMessage {
  id: string;
  receivedAt: number;
}

export type ConnectionStatus =
  | "idle"
  | "connecting"
  | "connected"
  | "reconnecting"
  | "error";