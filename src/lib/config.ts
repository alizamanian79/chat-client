// Must match WebSocketConfig + ChatMessageController on the Spring side.
export const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? "http://localhost:8080/wss";
export const TOKEN_COOKIE = "accessToken";
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";


export const DESTINATIONS = {
  send: "/app/chat.sendMessage",
  addUser: "/app/chat.addUser",
  leave: "/app/chat.leaveRoom",
  topic: (roomId: string) => `/topic/${roomId}`,
};

export const MAX_MESSAGES = 500;
export const MAX_MESSAGE_LENGTH = 500;
