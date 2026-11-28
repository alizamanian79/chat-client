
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

export function useChatSocket(username: string) {

  const clientRef = useRef<Client | null>(null);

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

    setStatus("connecting");

    const client = new Client({

      // SockJS connection
      webSocketFactory: () => new SockJS(WS_URL),

      reconnectDelay: 4000,

      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,

      beforeConnect: (c) => {

        const currentToken = Cookies.get(TOKEN_COOKIE);

        if (!currentToken) {
          active = false;
          void c.deactivate();
          logout();
          return;
        }

        c.connectHeaders = {
          Authorization: `Bearer ${currentToken}`,
        };
      },

      onConnect: () => {

        if (!active) return;

        console.log("WebSocket connected");

        setStatus("connected");

        client.subscribe(
          DESTINATIONS.topic,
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
            sender: username,
            type: "JOIN",
          } satisfies ChatMessage),
        });
      },

      onWebSocketClose: (event) => {

        console.log("WebSocket closed:", event.code, event.reason);

        if (active) {
          setStatus("reconnecting");
        }
      },

      onWebSocketError: (event) => {
        console.error("WebSocket error:", event);
      },

      onStompError: (frame) => {

        if (!active) return;

        console.error("STOMP error:", frame.headers);
        console.error("STOMP details:", frame.body);

        active = false;

        setStatus("error");

        Cookies.remove(TOKEN_COOKIE);

        void client.deactivate();

        logout();
      },
    });

    clientRef.current = client;

    client.activate();

    return () => {

      active = false;

      clientRef.current = null;

      void client.deactivate();
    };

  }, [username, setStatus, addMessage, logout]);

  const sendMessage = useCallback(
    (content: string) => {

      const client = clientRef.current;

      if (!client?.connected) {
        console.warn("WebSocket is not connected");
        return false;
      }

      client.publish({
        destination: DESTINATIONS.send,
        body: JSON.stringify({
          sender: username,
          content,
          type: "CHAT",
        } satisfies ChatMessage),
      });

      return true;
    },
    [username],
  );

  return { sendMessage };
}
