
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
    errorMessage,
    loginRequest,
    registerRequest,
} from "@/lib/auth";

import { useChatStore } from "@/store/chatStore";

type Mode = "login" | "register";

const field =
    "mt-2 w-full rounded-xl border border-ink/15 bg-paper/60 px-4 py-3 text-base outline-none transition focus:border-teal focus:bg-white";

function validate(
    mode: Mode,
    name: string,
    username: string,
    password: string,
    roomId: string
): string {
    if (mode === "register") {
        if (!name.trim()) {
            return "نام نمی‌تواند خالی باشد";
        }

        if (name.trim().length < 2 || name.trim().length > 50) {
            return "نام باید بین ۲ تا ۵۰ کاراکتر باشد";
        }
    }

    if (!username.trim()) {
        return "نام کاربری نمی‌تواند خالی باشد";
    }

    if (
        mode === "register" &&
        (username.trim().length < 3 || username.trim().length > 30)
    ) {
        return "نام کاربری باید بین ۳ تا ۳۰ کاراکتر باشد";
    }

    if (!password.trim()) {
        return "رمز عبور نمی‌تواند خالی باشد";
    }

    if (!roomId.trim()) {
        return "شناسه اتاق نمی‌تواند خالی باشد";
    }

    if (!/^[a-zA-Z0-9_-]{1,100}$/.test(roomId.trim())) {
        return "شناسه اتاق فقط می‌تواند شامل حروف انگلیسی، اعداد، خط تیره و زیرخط باشد";
    }

    return "";
}

export default function LoginForm() {
    const router = useRouter();
    const login = useChatStore((state) => state.login);

    const [mode, setMode] = useState<Mode>("login");

    const [name, setName] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [roomId, setRoomId] = useState("");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const submit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (loading) return;

        const cleanName = name.trim();
        const cleanUsername = username.trim();
        const cleanRoomId = roomId.trim();

        const validationError = validate(
            mode,
            cleanName,
            cleanUsername,
            password,
            cleanRoomId
        );

        if (validationError) {
            setError(validationError);
            return;
        }

        setError("");
        setLoading(true);

        try {
            if (mode === "register") {
                await registerRequest({
                    name: cleanName,
                    slug: cleanUsername.toLowerCase(),
                    username: cleanUsername,
                    password,
                    refreshToken: false,
                });
            }

            const sub = await loginRequest({
                username: cleanUsername,
                password,
                refreshToken: false,
            });

            login(sub);

            router.replace(`/chat/${encodeURIComponent(cleanRoomId)}`);
        } catch (err: unknown) {
            setError(errorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    const switchMode = () => {
        setMode((current) =>
            current === "login" ? "register" : "login"
        );

        setError("");
    };

    return (
        <main className="flex min-h-[100dvh] items-center justify-center px-4 py-10">
            <form
                onSubmit={submit}
                noValidate
                className="w-full max-w-sm rounded-3xl bg-white p-7 shadow-[0_20px_50px_-24px_rgba(16,48,47,.35)] sm:p-9"
            >
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal text-xl text-white">
                    ✦
                </div>

                <h1 className="text-2xl font-bold">
                    {mode === "login" ? "ورود به گفتگو" : "ساخت حساب"}
                </h1>

                {mode === "register" && (
                    <>
                        <label htmlFor="name" className="mt-6 block text-sm font-medium">
                            نام
                        </label>

                        <input
                            id="name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            maxLength={50}
                            dir="auto"
                            autoComplete="name"
                            disabled={loading}
                            className={field}
                        />
                    </>
                )}

                <label htmlFor="username" className="mt-5 block text-sm font-medium">
                    نام کاربری
                </label>

                <input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    maxLength={30}
                    dir="auto"
                    autoComplete="username"
                    disabled={loading}
                    className={field}
                />

                <label htmlFor="password" className="mt-5 block text-sm font-medium">
                    رمز عبور
                </label>

                <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    dir="ltr"
                    autoComplete={
                        mode === "login"
                            ? "current-password"
                            : "new-password"
                    }
                    disabled={loading}
                    className={field}
                />

                <label htmlFor="roomId" className="mt-5 block text-sm font-medium">
                    شناسه اتاق گفتگو
                </label>

                <input
                    id="roomId"
                    type="text"
                    value={roomId}
                    onChange={(e) => setRoomId(e.target.value)}
                    placeholder="مثلاً java-room"
                    maxLength={100}
                    dir="ltr"
                    autoComplete="off"
                    disabled={loading}
                    className={field}
                />

                <p className="mt-2 text-xs text-ink/50">
                    اگر اتاق وجود نداشته باشد، به‌صورت خودکار ساخته می‌شود.
                </p>

                {error && (
                    <p role="alert" className="mt-4 text-sm text-red-700">
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="mt-6 w-full rounded-xl bg-teal py-3 text-base font-semibold text-white transition hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {loading
                        ? "کمی صبر کن…"
                        : mode === "login"
                            ? "ورود"
                            : "ثبت‌نام و ورود"}
                </button>

                <button
                    type="button"
                    onClick={switchMode}
                    disabled={loading}
                    className="mt-4 w-full text-sm text-teal hover:underline disabled:opacity-50"
                >
                    {mode === "login"
                        ? "حساب نداری؟ ثبت‌نام کن"
                        : "حساب داری؟ وارد شو"}
                </button>
            </form>
        </main>
    );
}
