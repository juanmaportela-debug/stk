import { useEffect, useState } from "react";
import { Newspaper } from "lucide-react";

const SOURCE_COLORS = {
  INFOBAE: "text-orange-400",
  CLARIN: "text-red-400",
  "LA NACION": "text-blue-400",
  "PAGINA 12": "text-emerald-400",
  LPO: "text-yellow-400",
  "TENDENCIAS AR": "text-purple-400",
};
const SPEEDS = [1, 1.5, 2, 3];
const SPEED_KEY = "multistream_ticker_speed_v1";
const REFRESH_MS = 600 * 1000;

// Los titulares los genera scripts/fetch-news.mjs en public/news.json (GitHub Actions los actualiza).
const NEWS_URL = `${import.meta.env.BASE_URL}news.json`;

export default function NewsTicker() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [speed, setSpeedState] = useState(() => {
    const v = parseFloat(localStorage.getItem(SPEED_KEY));
    return SPEEDS.includes(v) ? v : 1;
  });

  const setSpeed = (v) => {
    setSpeedState(v);
    localStorage.setItem(SPEED_KEY, String(v));
  };

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const res = await fetch(`${NEWS_URL}?t=${Date.now()}`, { cache: "no-store" });
        if (!res.ok) throw new Error(res.statusText);
        const data = await res.json();
        if (alive && data?.items?.length) setItems(data.items);
      } catch {
        /* sin titulares disponibles */
      } finally {
        if (alive) setLoading(false);
      }
    };
    load();
    const id = setInterval(load, REFRESH_MS);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  const loop = items.length > 0 ? [...items, ...items] : [];
  const duration = Math.max(25, items.length * 1.2) / speed;

  return (
    <div className="relative z-40 h-11 flex items-center border-t border-cyan-500/20 bg-[#0a0a0a]/90 backdrop-blur-md overflow-hidden">
      <div className="flex items-center gap-2 px-3 h-full bg-red-500/10 border-r border-red-500/30 flex-shrink-0">
        <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
        <Newspaper className="w-3.5 h-3.5 text-red-400" />
        <span className="text-[10px] font-bold tracking-widest text-red-400 hidden sm:inline">ÚLTIMO MOMENTO</span>
      </div>
      {loading && items.length === 0 ? (
        <div className="px-4 text-xs font-mono text-cyan-400/40">CARGANDO TITULARES...</div>
      ) : items.length === 0 ? (
        <div className="px-4 text-xs font-mono text-cyan-400/40">SIN TITULARES DISPONIBLES</div>
      ) : (
        <div className="flex-1 overflow-hidden">
          <div
            className="news-ticker-track flex items-center gap-8 whitespace-nowrap will-change-transform"
            style={{ animationDuration: `${duration}s` }}
          >
            {loop.map((item, i) => (
              <a
                key={`${item.source}-${i}`}
                href={item.link || "#"}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-xs font-mono text-cyan-100/80 hover:text-cyan-300 transition-colors"
              >
                <span className={`text-[10px] font-bold tracking-wider ${SOURCE_COLORS[item.source] || "text-cyan-400"}`}>
                  {item.source}
                </span>
                <span className="text-cyan-400/30">•</span>
                <span>{item.title}</span>
              </a>
            ))}
          </div>
        </div>
      )}
      <div className="flex items-center gap-1 px-2 h-full bg-cyan-500/5 border-l border-cyan-500/20 flex-shrink-0">
        {SPEEDS.map((s) => (
          <button
            key={s}
            onClick={() => setSpeed(s)}
            title={`Velocidad ${s}x`}
            className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold transition-colors ${
              speed === s ? "bg-cyan-500/25 text-cyan-300" : "text-cyan-400/40 hover:text-cyan-300"
            }`}
          >
            {s}x
          </button>
        ))}
      </div>
    </div>
  );
}
