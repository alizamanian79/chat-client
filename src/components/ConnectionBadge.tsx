import type { ConnectionStatus } from "@/lib/types";

const MAP: Record<ConnectionStatus, { label: string; dot: string }> = {
  idle: { label: "آماده", dot: "bg-ink/30" },
  connecting: { label: "در حال اتصال…", dot: "bg-amber animate-pulse" },
  connected: { label: "آنلاین", dot: "bg-emerald-500" },
  reconnecting: { label: "اتصال قطع شد، تلاش مجدد…", dot: "bg-amber animate-pulse" },
  error: { label: "خطا در اتصال", dot: "bg-red-600" },
};

export default function ConnectionBadge({ status }: { status: ConnectionStatus }) {
  const { label, dot } = MAP[status];
  return (
    <span className="inline-flex items-center gap-2 text-xs text-ink/70" role="status">
      <span className={`h-2 w-2 rounded-full ${dot}`} aria-hidden />
      {label}
    </span>
  );
}
