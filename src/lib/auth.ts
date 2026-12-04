
import axios from "axios";
import Cookies from "js-cookie";

import { API_URL, TOKEN_COOKIE } from "./config";

export interface Credentials {
    username: string;
    password: string;
    refreshToken: boolean;
}

export interface RegisterData extends Credentials {
    name: string;
    slug?: string;
}

export interface JwtPayload {
    sub?: string;
    username?: string;
    preferred_username?: string;
    name?: string;
    exp?: number;
    iat?: number;
    [key: string]: unknown;
}

const http = axios.create({
    baseURL: API_URL,
    timeout: 10000,
});

// Decode JWT payload
function payload(token: string): JwtPayload | null {
    try {
        const parts = token.split(".");

        if (parts.length !== 3) return null;

        const b64 = parts[1]
            .replace(/-/g, "+")
            .replace(/_/g, "/");

        const padded = b64.padEnd(
            b64.length + ((4 - (b64.length % 4)) % 4),
            "="
        );

        const bytes = Uint8Array.from(
            atob(padded),
            (ch) => ch.charCodeAt(0)
        );

        return JSON.parse(
            new TextDecoder().decode(bytes)
        ) as JwtPayload;

    } catch {
        return null;
    }
}

// Extract JWT from API response
function pickToken(body: unknown): string | null {
    const data = body as Record<string, unknown>;

    const nestedData = data?.data as Record<string, unknown> | undefined;

    const candidates = [
        nestedData?.access_token,
        nestedData?.accessToken,
        data?.access_token,
        data?.accessToken,
        nestedData?.token,
        data?.token,
        data?.data,
    ];

    return (
        candidates.find(
            (v): v is string =>
                typeof v === "string" &&
                v.split(".").length === 3
        ) ?? null
    );
}

// Get username from JWT
export function getUsernameFromToken(
    token?: string
): string | null {
    const currentToken = token ?? Cookies.get(TOKEN_COOKIE);

    if (!currentToken) return null;

    const p = payload(currentToken);

    if (!p) return null;

    return (
        p.preferred_username ??
        p.username ??
        p.sub ??
        null
    );
}

// Get complete JWT payload
export function getTokenPayload(): JwtPayload | null {
    const token = Cookies.get(TOKEN_COOKIE);

    if (!token) return null;

    return payload(token);
}

// Handle API errors
export function errorMessage(err: unknown): string {
    if (axios.isAxiosError(err)) {
        if (!err.response) {
            return "ارتباط با سرور برقرار نشد.";
        }

        const d = err.response.data;

        const text =
            d?.message ||
            d?.errors?.[0]?.defaultMessage ||
            d?.detail;

        if (typeof text === "string" && text.trim()) {
            return text;
        }

        const s = err.response.status;

        if (s === 401 || s === 403) {
            return "نام کاربری یا رمز عبور اشتباه است.";
        }

        if (s === 409) {
            return "این نام کاربری قبلاً ثبت شده است.";
        }

        return `خطای سرور (${s})`;
    }

    return err instanceof Error
        ? err.message
        : "خطای ناشناخته";
}

// Save access token
function saveToken(token: string) {
    const exp = payload(token)?.exp;

    Cookies.set(TOKEN_COOKIE, token, {
        sameSite: "strict",
        secure: location.protocol === "https:",
        expires: exp
            ? new Date(exp * 1000)
            : 1,
    });
}

// Login
export async function loginRequest(
    c: Credentials
): Promise<string> {
    const { data } = await http.post(
        "/api/v1/auth/login",
        {
            username: c.username,
            password: c.password,
            refreshToken: c.refreshToken,
        }
    );

    const token = pickToken(data);

    if (!token) {
        console.error("Login response:", data);
        throw new Error("توکن در پاسخ سرور پیدا نشد.");
    }

    saveToken(token);

    const username = getUsernameFromToken(token);

    if (!username) {
        throw new Error(
            "نام کاربری در اطلاعات توکن پیدا نشد."
        );
    }

    return username;
}

// Register
export async function registerRequest(
    d: RegisterData
): Promise<void> {
    await http.post("/api/v1/auth/register", d);
}

// Restore session after page refresh
export function restoreSession(): string | null {
    const token = Cookies.get(TOKEN_COOKIE);

    if (!token) return null;

    const p = payload(token);

    if (!p?.sub || (p.exp && p.exp * 1000 < Date.now())) {
        Cookies.remove(TOKEN_COOKIE);
        return null;
    }

    return (
        p.preferred_username ??
        p.username ??
        p.sub
    );
}

// Clear authentication
export function clearToken() {
    Cookies.remove(TOKEN_COOKIE);
}
