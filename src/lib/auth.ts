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

const http = axios.create({ baseURL: API_URL, timeout: 10000 });

function payload(token: string): { sub?: string; exp?: number } | null {
    try {
        const b64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
        const bytes = Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0));
        return JSON.parse(new TextDecoder().decode(bytes));
    } catch {
        return null;
    }
}

// Looks for the JWT in the usual places of CustomResponse; adjust once you know its shape.
function pickToken(body: any): string | null {
    const candidates = [
        body?.data?.access_token,
        body?.data?.accessToken,
        body?.access_token,
        body?.accessToken,
        body?.data?.token,
        body?.token,
        body?.data,
    ];
    return candidates.find((v) => typeof v === "string" && v.split(".").length === 3) ?? null;
}

export function errorMessage(err: unknown): string {
    if (axios.isAxiosError(err)) {
        if (!err.response) return "ارتباط با سرور برقرار نشد.";
        const d = err.response.data;
        const text = d?.message || d?.errors?.[0]?.defaultMessage || d?.detail;
        if (typeof text === "string" && text.trim()) return text;
        const s = err.response.status;
        if (s === 401 || s === 403) return "نام کاربری یا رمز عبور اشتباه است.";
        if (s === 409) return "این نام کاربری قبلاً ثبت شده است.";
        return `خطای سرور (${s})`;
    }
    return err instanceof Error ? err.message : "خطای ناشناخته";
}

function saveToken(token: string) {
    const exp = payload(token)?.exp;
    Cookies.set(TOKEN_COOKIE, token, {
        sameSite: "strict",
        secure: location.protocol === "https:",
        expires: exp ? new Date(exp * 1000) : 1,
    });
}

export async function loginRequest(c: Credentials): Promise<string> {
    const { data } = await http.post(
        "/api/v1/auth/login",
        {
            username: c.username,
            password: c.password,
            refreshToken: false
        }
    );

    const token = pickToken(data);

    if (!token) {
        console.error("Login response:", data);
        throw new Error("توکن در پاسخ سرور پیدا نشد.");
    }

    saveToken(token);

    return payload(token)?.sub ?? c.username;
}




export async function registerRequest(d: RegisterData): Promise<void> {
    await http.post("/api/v1/auth/register", d);
}

// Used on page load so a refresh doesn't log the user out.
export function restoreSession(): string | null {
    const token = Cookies.get(TOKEN_COOKIE);
    if (!token) return null;
    const p = payload(token);
    if (!p?.sub || (p.exp && p.exp * 1000 < Date.now())) {
        Cookies.remove(TOKEN_COOKIE);
        return null;
    }
    return p.sub;
}

export function clearToken() {
    Cookies.remove(TOKEN_COOKIE);
}