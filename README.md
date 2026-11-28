# chat-client

Next.js 14 (App Router, TSX) + Tailwind + Zustand + STOMP/SockJS client for `chat_server`.

## Run
    npm install
    cp .env.local.example .env.local   # set NEXT_PUBLIC_WS_URL if needed
    npm run dev                        # http://localhost:3000

## Backend checklist (Spring)

1. CORS for the SockJS endpoint:

       registry.addEndpoint("/wss")
               .setAllowedOriginPatterns("http://localhost:3000")
               .withSockJS();

2. If Spring Security is on, permit the handshake: `requestMatchers("/wss/**").permitAll()`.

3. The client sends to `/app/chat.sendMessagee` (double "e", same as your controller).
   If you fix the typo on the server, change `DESTINATIONS.send` in `src/lib/config.ts`.

4. `MessageType` must contain CHAT, JOIN, LEAVE (see `src/lib/types.ts`).

5. To broadcast LEAVE when a tab closes:

       @Component
       @RequiredArgsConstructor
       public class WebSocketEventListener {
           private final SimpMessageSendingOperations messagingTemplate;

           @EventListener
           public void onDisconnect(SessionDisconnectEvent event) {
               StompHeaderAccessor h = StompHeaderAccessor.wrap(event.getMessage());
               Object username = h.getSessionAttributes() == null ? null : h.getSessionAttributes().get("username");
               if (username != null) {
                   messagingTemplate.convertAndSend("/topic/public",
                       ChatMessage.builder().type(MessageType.LEAVE).sender(username.toString()).build());
               }
           }
       }
