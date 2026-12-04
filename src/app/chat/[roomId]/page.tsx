
"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";

import ChatRoom from "@/components/ChatRoom";
import { restoreSession } from "@/lib/auth";
import { useChatStore } from "@/store/chatStore";

export default function ChatPage() {
    const params = useParams<{ roomId: string }>();
    const router = useRouter();

    const username = useChatStore((state) => state.username);
    const login = useChatStore((state) => state.login);

    const roomId = params.roomId;

    useEffect(() => {
        if (!username) {
            const savedUsername = restoreSession();

            if (savedUsername) {
                login(savedUsername);
            } else {
                router.replace("/");
            }
        }
    }, [username, login, router]);

    if (!username) {
        return (
            <main className="flex min-h-screen items-center justify-center">
                در حال بررسی ورود...
            </main>
        );
    }

    return (
        <ChatRoom
            username={username}
            roomId={roomId}
        />
    );
}
