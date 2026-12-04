
"use client";

import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import Cookies from "js-cookie";
import { useCallback, useEffect, useRef } from "react";

import {
  DESTINATIONS,
  TOKEN_COOKIE,
  WS_URL,
} from "@/lib/config";

import type { ChatMessage } from "@/lib/types";
import { useChatStore } from "@/store/chatStore";

export function useChatSocket(username: string, roomId: string) {
  const clientRef = useRef<Client | null>(null);
  const joinedRef = useRef(false);

  const setStatus = useChatStore((s) => s.setStatus);
  const addMessage = useChatStore((s) => s.addMessage);
  const logout = useChatStore((s) => s.logout);

  useEffect(() => {
    const token = Cookies.get(TOKEN_COOKIE);

    if (!token) {
      logout();
      return;
    }

    let active = true;
    joinedRef.current = false;

    setStatus("connecting");

    const client = new Client({
      webSocketFactory: () => new SockJS(WS_URL),
      reconnectDelay: 4000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,

      beforeConnect: (currentClient) => {
        const currentToken = Cookies.get(TOKEN_COOKIE);

        if (!currentToken) {
          active = false;
          logout();
          void currentClient.deactivate();
          return;
        }

        currentClient.connectHeaders = {
          Authorization: `Bearer ${currentToken}`,
        };
      },

      onConnect: () => {
        if (!active) return;

        setStatus("connected");

        client.subscribe(
          DESTINATIONS.topic(roomId),
          (frame) => {
            try {
              const message = JSON.parse(frame.body) as ChatMessage;
              addMessage(message);
            } catch (error) {
              console.error("Invalid message:", error);
            }
          }
        );

        client.publish({
          destination: DESTINATIONS.addUser,
          body: JSON.stringify({
            roomId,
            type: "JOIN",
          } satisfies ChatMessage),
        });

        joinedRef.current = true;
      },

      onWebSocketClose: () => {
        joinedRef.current = false;

        if (active) {
          setStatus("reconnecting");
        }
      },

      onWebSocketError: (event) => {
        console.error("WebSocket error:", event);
      },

      onStompError: (frame) => {
        console.error("STOMP error:", frame.headers);
        console.error("STOMP details:", frame.body);

        if (active) {
          setStatus("error");
        }
      },
    });

    clientRef.current = client;
    client.activate();

    return () => {
      active = false;
      joinedRef.current = false;
      clientRef.current = null;
      void client.deactivate();
    };
  }, [username, roomId, setStatus, addMessage, logout]);

  const sendMessage = useCallback(
    (content: string): boolean => {
      const client = clientRef.current;

      if (!client?.connected || !content.trim()) {
        return false;
      }

      client.publish({
        destination: DESTINATIONS.send,
        body: JSON.stringify({
          content: content.trim(),
          roomId,
          type: "CHAT",
        } satisfies ChatMessage),
      });

      return true;
    },
    [roomId]
  );

  const leaveRoom = useCallback((): boolean => {
    const client = clientRef.current;

    if (!client?.connected || !joinedRef.current) {
      return false;
    }

    client.publish({
      destination: DESTINATIONS.leave,
      body: JSON.stringify({
        roomId,
        type: "LEAVE",
      } satisfies ChatMessage),
    });

    joinedRef.current = false;

    console.log("Leave message sent:", roomId);

    return true;
  }, [roomId]);

  return {
    sendMessage,
    leaveRoom,
  };
}
