/*
 * Faint, decorative chart drawings (line + area, bars, donut, scatter) set into a section's corner,
 * like figures left on a drafting table. Illustrative shapes only: no numbers, hidden from assistive tech;
 * on phones they sit smaller and lighter behind the section heading.
 */
const INK = "#9aa8d8";

function LineArea() {
  return (
    <svg viewBox="0 0 520 340" className="h-full w-full" fill="none">
      {[60, 120, 180, 240, 300].map((y) => (
        <line key={y} x1="20" x2="500" y1={y} y2={y} stroke={INK} strokeOpacity=".56" strokeDasharray="2 6" />
      ))}
      <path d="M20 270 C80 250 110 200 160 210 S250 150 300 160 S390 90 440 100 S490 60 500 55 V300 H20Z" fill="url(#cb-a)" />
      <path d="M20 270 C80 250 110 200 160 210 S250 150 300 160 S390 90 440 100 S490 60 500 55" stroke="#3b4ee8" strokeOpacity=".56" strokeWidth="2" />
      <path d="M20 290 C90 280 140 250 200 255 S300 215 350 220 S450 180 500 170" stroke="#ff8a65" strokeOpacity=".56" strokeWidth="1.5" strokeDasharray="5 5" />
      {[[160, 210], [300, 160], [440, 100]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="4.5" fill="#fff" stroke="#3b4ee8" strokeOpacity=".72" strokeWidth="1.5" />
      ))}
      {[20, 116, 212, 308, 404, 500].map((x) => (
        <line key={x} x1={x} x2={x} y1="300" y2="306" stroke={INK} strokeOpacity=".80" />
      ))}
      <defs>
        <linearGradient id="cb-a" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#3b4ee8" stopOpacity=".19" />
          <stop offset="1" stopColor="#3b4ee8" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function BarsDonut() {
  const bars = [70, 110, 90, 150, 125, 185, 160, 210];
  return (
    <svg viewBox="0 0 520 340" className="h-full w-full" fill="none">
      <line x1="20" x2="330" y1="300" y2="300" stroke={INK} strokeOpacity=".80" />
      {bars.map((h, i) => (
        <rect key={i} x={30 + i * 37} y={300 - h} width="22" height={h} rx="5" fill={i === 5 ? "#ff8a65" : "#3b4ee8"} fillOpacity={i === 5 ? ".29" : ".14"} stroke={INK} strokeOpacity=".48" />
      ))}
      <circle cx="430" cy="110" r="58" stroke={INK} strokeOpacity=".40" strokeWidth="16" />
      <circle cx="430" cy="110" r="58" stroke="#3b4ee8" strokeOpacity=".45" strokeWidth="16" pathLength={100} strokeDasharray="62 100" transform="rotate(-90 430 110)" />
      <circle cx="430" cy="110" r="58" stroke="#ff8a65" strokeOpacity=".56" strokeWidth="16" pathLength={100} strokeDasharray="15 100" strokeDashoffset="-64" transform="rotate(-90 430 110)" />
      {[[380, 250], [400, 232], [418, 262], [436, 220], [452, 240], [470, 205], [488, 226], [500, 196]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="3.5" fill="#3b4ee8" fillOpacity=".40" />
      ))}
    </svg>
  );
}

export default function ChartBackdrop({ variant = "line", side = "right" }: { variant?: "line" | "bars"; side?: "left" | "right" }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute top-6 -z-10 w-[78vw] opacity-60 md:top-16 md:w-[min(42vw,560px)] md:opacity-100 ${side === "right" ? "-right-16 md:-right-10" : "-left-16 md:-left-10"} [mask-image:radial-gradient(closest-side,black_65%,transparent)]`}
    >
      {variant === "line" ? <LineArea /> : <BarsDonut />}
    </div>
  );
}
