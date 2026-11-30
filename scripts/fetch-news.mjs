// Descarga titulares de feeds RSS y genera public/news.json para la barra "ÚLTIMO MOMENTO".
// Reemplaza a la función de servidor `newsTicker` de Base44. Se ejecuta en GitHub Actions
// (ver .github/workflows/deploy.yml) o localmente con `npm run news`.
import { mkdir, writeFile } from "node:fs/promises";
import { XMLParser } from "fast-xml-parser";

const FEEDS = [
  { source: "INFOBAE", url: "https://www.infobae.com/arc/outboundfeeds/rss/" },
  { source: "CLARIN", url: "https://www.clarin.com/rss/lo-ultimo/" },
  { source: "LA NACION", url: "https://www.lanacion.com.ar/arc/outboundfeeds/rss/?outputType=xml" },
  { source: "PAGINA 12", url: "https://www.pagina12.com.ar/arc/outboundfeeds/rss/" },
  { source: "LPO", url: "https://www.lapoliticaonline.com/files/rss/ultimasnoticias.xml" },
  { source: "TENDENCIAS AR", url: "https://trends.google.com/trending/rss?geo=AR" },
];

const PER_SOURCE = 8;
const TIMEOUT_MS = 15000;
const OUT = new URL("../public/news.json", import.meta.url);

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_" });

const text = (v) => {
  if (v == null) return "";
  if (typeof v === "string" || typeof v === "number") return String(v);
  if (typeof v === "object") return text(v["#text"] ?? v["@_href"] ?? "");
  return "";
};

const clean = (s) =>
  s
    .replace(/<!\[CDATA\[|\]\]>/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();

async function fetchFeed({ source, url }) {
  const res = await fetch(url, {
    headers: { "user-agent": "Mozilla/5.0 (multistream-news-bot)", accept: "application/rss+xml, application/xml, text/xml, */*" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const xml = parser.parse(await res.text());
  // RSS 2.0 (channel.item) o Atom (feed.entry)
  let items = xml?.rss?.channel?.item ?? xml?.feed?.entry ?? xml?.["rdf:RDF"]?.item ?? [];
  if (!Array.isArray(items)) items = [items];
  return items
    .map((it) => ({
      source,
      title: clean(text(it.title)),
      link: text(it.link) || text(it.guid) || "",
    }))
    .filter((it) => it.title)
    .slice(0, PER_SOURCE);
}

const results = await Promise.allSettled(FEEDS.map(fetchFeed));
const perSource = [];
results.forEach((r, i) => {
  const { source } = FEEDS[i];
  if (r.status === "fulfilled") {
    console.log(`✔ ${source}: ${r.value.length} titulares`);
    perSource.push(r.value);
  } else {
    console.warn(`✘ ${source}: ${r.reason?.message ?? r.reason}`);
  }
});

// Intercala las fuentes para que el ticker no muestre un solo medio seguido.
const items = [];
for (let i = 0; i < PER_SOURCE; i++) for (const list of perSource) if (list[i]) items.push(list[i]);

await mkdir(new URL("../public/", import.meta.url), { recursive: true });
await writeFile(OUT, JSON.stringify({ updated_at: new Date().toISOString(), items }, null, 2));
console.log(`→ public/news.json (${items.length} titulares)`);
