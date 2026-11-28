const TONES = [
  { bg: "#D6E6E2", fg: "#14504C" },
  { bg: "#F6E3B8", fg: "#7A5311" },
  { bg: "#DCE3F3", fg: "#2D3F7A" },
  { bg: "#F1D9D4", fg: "#7A2E22" },
  { bg: "#E2DBF0", fg: "#4A3379" },
  { bg: "#DDEBC9", fg: "#3C5A17" },
];

export function avatarTone(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return TONES[h % TONES.length];
}

export function initial(name: string) {
  return Array.from(name.trim())[0]?.toUpperCase() ?? "?";
}
