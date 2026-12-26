export type DemoElement = "solar" | "tide" | "ember" | "grove" | "storm" | "void";
export type DemoRarity = "common" | "rare" | "mythic";

export interface DemoArtSpec {
  id: string;
  name: string;
  number: string;
  setId: string;
  language: string;
  element: DemoElement;
  rarity: DemoRarity;
  power: number;
}

interface Palette {
  frameStart: string;
  frameEnd: string;
  skyTop: string;
  skyBottom: string;
  accent: string;
  glow: string;
}

const PALETTES: Record<DemoElement, Palette> = {
  solar: {
    frameStart: "#fbbf24",
    frameEnd: "#f97316",
    skyTop: "#451a03",
    skyBottom: "#f59e0b",
    accent: "#fef08a",
    glow: "#fde047",
  },
  tide: {
    frameStart: "#38bdf8",
    frameEnd: "#2563eb",
    skyTop: "#082f49",
    skyBottom: "#0ea5e9",
    accent: "#bae6fd",
    glow: "#7dd3fc",
  },
  ember: {
    frameStart: "#fb7185",
    frameEnd: "#dc2626",
    skyTop: "#450a0a",
    skyBottom: "#ef4444",
    accent: "#fecdd3",
    glow: "#fda4af",
  },
  grove: {
    frameStart: "#34d399",
    frameEnd: "#0d9488",
    skyTop: "#022c22",
    skyBottom: "#10b981",
    accent: "#a7f3d0",
    glow: "#6ee7b7",
  },
  storm: {
    frameStart: "#818cf8",
    frameEnd: "#4f46e5",
    skyTop: "#1e1b4b",
    skyBottom: "#6366f1",
    accent: "#e0e7ff",
    glow: "#a5b4fc",
  },
  void: {
    frameStart: "#c084fc",
    frameEnd: "#7e22ce",
    skyTop: "#2e1065",
    skyBottom: "#9333ea",
    accent: "#f3e8ff",
    glow: "#d8b4fe",
  },
};

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function buildEmblem(seed: number, palette: Palette): string {
  const variant = seed % 4;
  const cx = 125;
  const cy = 148;
  const tilt = (seed % 30) - 15;
  const star1X = 48 + (seed % 35);
  const star2X = 175 + (seed % 32);
  const star1Y = 72 + ((seed >> 4) % 28);
  const star2Y = 76 + ((seed >> 8) % 34);

  const stars = [
    `<circle cx="${star1X}" cy="${star1Y}" r="2.2" fill="${palette.accent}" opacity="0.85" />`,
    `<circle cx="${star2X}" cy="${star2Y}" r="1.8" fill="${palette.accent}" opacity="0.7" />`,
    `<circle cx="${68 + (seed % 110)}" cy="${64 + ((seed >> 6) % 24)}" r="1.3" fill="#ffffff" opacity="0.65" />`,
  ].join("");

  if (variant === 0) {
    return `${stars}
      <circle cx="${cx}" cy="${cy}" r="54" fill="${palette.glow}" opacity="0.18" />
      <circle cx="${cx}" cy="${cy}" r="36" fill="${palette.accent}" opacity="0.92" />
      <ellipse cx="${cx}" cy="${cy}" rx="64" ry="18" fill="none" stroke="#ffffff" stroke-opacity="0.75" stroke-width="2.5" transform="rotate(${tilt - 18} ${cx} ${cy})" />
      <path d="M22 214 L78 164 L126 196 L172 152 L228 214 Z" fill="${palette.skyTop}" opacity="0.78" />`;
  }
  if (variant === 1) {
    return `${stars}
      <polygon points="${cx},84 ${cx + 46},${cy} ${cx},212 ${cx - 46},${cy}" fill="${palette.accent}" opacity="0.9" />
      <polygon points="${cx},100 ${cx + 30},${cy} ${cx},196 ${cx - 30},${cy}" fill="${palette.glow}" opacity="0.45" />
      <circle cx="${cx}" cy="${cy}" r="58" fill="none" stroke="${palette.accent}" stroke-opacity="0.45" stroke-width="2" stroke-dasharray="6 8" />
      <path d="M22 214 Q84 184 125 202 T228 190 L228 214 Z" fill="${palette.skyTop}" opacity="0.75" />`;
  }
  if (variant === 2) {
    return `${stars}
      <circle cx="${cx}" cy="${cy}" r="48" fill="${palette.glow}" opacity="0.22" />
      <polygon points="${cx},88 ${cx + 52},178 ${cx - 52},178" fill="${palette.accent}" opacity="0.88" transform="rotate(${tilt} ${cx} ${cy})" />
      <polygon points="${cx},108 ${cx + 32},168 ${cx - 32},168" fill="${palette.skyTop}" opacity="0.6" transform="rotate(${tilt} ${cx} ${cy})" />
      <rect x="22" y="190" width="206" height="24" fill="${palette.skyTop}" opacity="0.72" />`;
  }
  return `${stars}
    <circle cx="${cx}" cy="${cy}" r="44" fill="${palette.accent}" opacity="0.88" />
    <circle cx="${cx + 16}" cy="${cy - 10}" r="36" fill="${palette.skyTop}" opacity="0.75" />
    <path d="M22 214 L64 176 L108 198 L156 168 L228 214 Z" fill="${palette.skyTop}" opacity="0.82" />
    <circle cx="${cx}" cy="${cy}" r="60" fill="none" stroke="#ffffff" stroke-opacity="0.45" stroke-width="1.5" />`;
}

function rarityPips(rarity: DemoRarity, accent: string): string {
  const count = rarity === "mythic" ? 3 : rarity === "rare" ? 2 : 1;
  return Array.from({ length: count }, (_, i) => {
    const x = 198 + i * 13 - (count - 1) * 13;
    return `<polygon points="${x},309 ${x + 4},314 ${x},319 ${x - 4},314" fill="${accent}" />`;
  }).join("");
}

export function buildDemoCardSvg(spec: DemoArtSpec): string {
  const palette = PALETTES[spec.element];
  const seed = hashString(spec.id);
  const safeName = escapeXml(spec.name);
  const safeSet = escapeXml(spec.setId.toUpperCase());
  const safeNumber = escapeXml(spec.number);
  const safeLang = escapeXml(spec.language.toUpperCase());
  const safeId = escapeXml(spec.id.replace(/[^a-zA-Z0-9_-]/g, "_"));

  const foilOverlay =
    spec.rarity === "common"
      ? ""
      : `<rect x="0" y="0" width="250" height="350" rx="18" fill="url(#foil-${safeId})" opacity="${spec.rarity === "mythic" ? "0.35" : "0.18"}" />`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 350" width="250" height="350">
  <defs>
    <linearGradient id="frame-${safeId}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${palette.frameStart}" />
      <stop offset="100%" stop-color="${palette.frameEnd}" />
    </linearGradient>
    <linearGradient id="sky-${safeId}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${palette.skyTop}" />
      <stop offset="100%" stop-color="${palette.skyBottom}" />
    </linearGradient>
    <linearGradient id="foil-${safeId}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0" />
      <stop offset="42%" stop-color="#ffffff" stop-opacity="0.7" />
      <stop offset="56%" stop-color="#ffffff" stop-opacity="0" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.4" />
    </linearGradient>
    <clipPath id="art-${safeId}">
      <rect x="22" y="56" width="206" height="158" rx="10" />
    </clipPath>
  </defs>
  <rect x="0" y="0" width="250" height="350" rx="18" fill="url(#frame-${safeId})" />
  <rect x="10" y="10" width="230" height="330" rx="13" fill="#0f172a" fill-opacity="0.92" />
  <text x="24" y="38" fill="#f8fafc" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="700">${safeName}</text>
  <text x="226" y="38" text-anchor="end" fill="${palette.accent}" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700">${spec.power} PWR</text>
  <g clip-path="url(#art-${safeId})">
    <rect x="22" y="56" width="206" height="158" fill="url(#sky-${safeId})" />
    ${buildEmblem(seed, palette)}
  </g>
  <rect x="22" y="56" width="206" height="158" rx="10" fill="none" stroke="${palette.accent}" stroke-opacity="0.45" stroke-width="1.5" />
  <rect x="22" y="232" width="206" height="58" rx="9" fill="#1e293b" />
  <text x="34" y="255" fill="${palette.accent}" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700" letter-spacing="0.08em">${spec.element.toUpperCase()} · ${spec.rarity.toUpperCase()}</text>
  <text x="34" y="275" fill="#94a3b8" font-family="system-ui, -apple-system, sans-serif" font-size="11">Original sample card artwork</text>
  <text x="24" y="318" fill="#cbd5e1" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="600">${safeSet} · #${safeNumber} · ${safeLang}</text>
  ${rarityPips(spec.rarity, palette.accent)}
  ${foilOverlay}
</svg>`;
}

export function demoCardDataUrl(spec: DemoArtSpec): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(buildDemoCardSvg(spec))}`;
}
