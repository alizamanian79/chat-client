// Mirrors com.app.chat_server.dto.Request.MessageType.
// If your enum constants are named differently, change them here.
export type MessageType = "CHAT" | "JOIN" | "LEAVE";

// Mirrors com.app.chat_server.dto.Request.ChatMessage.
export interface ChatMessage {
  content?: string | null;
  sender: string;
  type: MessageType;
}

export interface UiMessage extends ChatMessage {
  id: string;
  receivedAt: number;
}

export type ConnectionStatus = "idle" | "connecting" | "connected" | "reconnecting" | "error";
