
"use client";

import { useRouter } from "next/navigation";

import { clearToken } from "@/lib/auth";
import { useChatSocket } from "@/hooks/useChatSocket";
import { useChatStore } from "@/store/chatStore";

import ConnectionBadge from "./ConnectionBadge";
import MessageInput from "./MessageInput";
import MessageList from "./MessageList";

interface ChatRoomProps {
    username: string;
    roomId: string;
}

export default function ChatRoom({
    username,
    roomId,
}: ChatRoomProps) {
    const router = useRouter();

    const { sendMessage, leaveRoom } = useChatSocket(username, roomId);

    const messages = useChatStore((state) => state.messages);
    const status = useChatStore((state) => state.status);
    const logout = useChatStore((state) => state.logout);

    const handleLogout = () => {
        leaveRoom();
        clearToken();
        logout();
        router.replace("/");
    };

    return (
        <main className="flex min-h-[100dvh] flex-col">
            <header className="flex items-center justify-between border-b border-ink/10 bg-white p-4">
                <div>
                    <h1 className="font-bold">
                        اتاق گفتگو: {roomId}
                    </h1>

                    <ConnectionBadge status={status} />
                </div>

                <div className="flex items-center gap-3">
                    <span className="text-sm">{username}</span>

                    <button
                        onClick={handleLogout}
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white"
                    >
                        خروج
                    </button>
                </div>
            </header>

            <div className="flex-1">
                <MessageList
                    messages={messages}
                    username={username}
                />
            </div>

            <MessageInput
                onSend={sendMessage}
                disabled={status !== "connected"}
            />
        </main>
    );
}
