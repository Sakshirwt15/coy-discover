import { SEED_PROFILES } from "@/server/seed";

const PALETTES: [string, string][] = [
  ["#ff9a8b", "#ff6a88"],
  ["#a18cd1", "#fbc2eb"],
  ["#84fab0", "#8fd3f4"],
  ["#f6d365", "#fda085"],
  ["#5ee7df", "#b490ca"],
  ["#ffecd2", "#fcb69f"],
  ["#c3cfe2", "#a1c4fd"],
  ["#fddb92", "#d1fdff"],
];

/** Placeholder photo: a gradient with the person's initial, served as SVG. */
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const profile = SEED_PROFILES.find((p) => p.id === params.id);
  if (!profile) return new Response("Not found", { status: 404 });

  const idx = SEED_PROFILES.indexOf(profile);
  const [a, b] = PALETTES[idx % PALETTES.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
<rect width="600" height="800" fill="url(#g)"/>
<circle cx="300" cy="300" r="120" fill="rgba(255,255,255,0.35)"/>
<path d="M100 760c0-150 90-240 200-240s200 90 200 240z" fill="rgba(255,255,255,0.35)"/>
<text x="300" y="345" font-family="system-ui,sans-serif" font-size="130" font-weight="700" text-anchor="middle" fill="rgba(255,255,255,0.95)">${profile.name[0]}</text>
</svg>`;

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=86400, immutable",
    },
  });
}
