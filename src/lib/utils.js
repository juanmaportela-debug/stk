import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const YT_PATTERNS = [
  /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/live\/)([^&\n?#]+)/,
  /youtube\.com\/watch\?.*v=([^&\n?#]+)/,
];

export function extractVideoId(url) {
  for (const re of YT_PATTERNS) {
    const m = url.match(re);
    if (m) return m[1];
  }
  return null;
}

// Grilla inicial de ventanas: 3 por fila, 480x360, separadas 20px.
export function gridPosition(index) {
  const row = Math.floor(index / 3);
  const col = index % 3;
  const width = 480;
  const height = 360;
  const gap = 20;
  return { x: gap + col * (width + gap), y: 100 + row * (height + gap), width, height };
}
