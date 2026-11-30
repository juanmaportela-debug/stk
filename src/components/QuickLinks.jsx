import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Check, Copy, Link2, Pencil, X } from "lucide-react";
import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui";

const STORAGE_KEY = "multistream_quick_links_v1";

export const DEFAULT_LINKS = [
  { name: "TN", url: "https://youtu.be/cb12KmMMDJA" },
  { name: "C5N", url: "https://www.youtube.com/watch?v=j6oh4Kqz3UM" },
  { name: "LN", url: "https://www.youtube.com/watch?v=FEWZjXj7M0c" },
  { name: "P12", url: "https://www.youtube.com/watch?v=21UP3XoRIBU" },
  { name: "C26", url: "https://www.youtube.com/watch?v=m30Lkn815zw" },
  { name: "CRO", url: "https://youtu.be/avly0uwZzOE" },
  { name: "LNOK", url: "https://www.youtube.com/watch?v=M_gUd2Bp9g0" },
  { name: "INFO", url: "https://www.youtube.com/watch?v=3nwbT7LrmUI" },
  { name: "RCV", url: "https://www.youtube.com/watch?v=__1v-V5yRwI" },
];

export default function QuickLinks() {
  const [links, setLinks] = useState(DEFAULT_LINKS);
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) setLinks(parsed);
      }
    } catch {
      /* ignorar datos corruptos */
    }
  }, []);

  const persist = (next) => {
    setLinks(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* almacenamiento no disponible */
    }
  };

  const copy = (url) => {
    navigator.clipboard.writeText(url);
    toast.success("URL copiada al portapapeles");
  };

  const startEdit = (index, url) => {
    setEditing(index);
    setDraft(url);
  };

  const saveEdit = (index) => {
    if (!draft.trim()) {
      toast.error("La URL no puede estar vacía");
      return;
    }
    persist(links.map((l, i) => (i === index ? { ...l, url: draft.trim() } : l)));
    setEditing(null);
    setDraft("");
    toast.success("Link actualizado");
  };

  const cancelEdit = () => {
    setEditing(null);
    setDraft("");
  };

  const restore = () => {
    persist(DEFAULT_LINKS);
    toast.success("Links restaurados a valores por defecto");
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button className="h-12 px-6 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/25 border border-purple-400/30">
          <Link2 className="w-5 h-5 mr-2" />
          LINKS
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80 bg-[#0d0d0d] border-cyan-500/30 p-2">
        {links.map((link, i) => (
          <DropdownMenuItem
            key={i}
            className="flex items-center justify-between p-3 cursor-pointer hover:bg-cyan-500/10 rounded focus:bg-cyan-500/10"
            onSelect={(e) => {
              if (editing !== null) {
                e.preventDefault();
                return;
              }
              copy(link.url);
            }}
          >
            <div className="flex-1 min-w-0 mr-3">
              <div className="text-cyan-400 font-semibold text-sm">{link.name}</div>
              {editing === i ? (
                <div className="flex items-center gap-1 mt-1" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      e.stopPropagation();
                      if (e.key === "Enter") saveEdit(i);
                      if (e.key === "Escape") cancelEdit();
                    }}
                    className="w-full bg-[#0a0a0a] border border-cyan-500/40 text-cyan-100 text-xs font-mono rounded px-2 py-1 focus:outline-none focus:border-cyan-500/60"
                    autoFocus
                  />
                  <button onClick={() => saveEdit(i)} className="p-1 hover:bg-green-500/20 rounded text-green-400">
                    <Check className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={cancelEdit} className="p-1 hover:bg-red-500/20 rounded text-red-400">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="text-cyan-400/50 text-xs font-mono truncate">{link.url}</div>
              )}
            </div>
            {editing === null && (
              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    startEdit(i, link.url);
                  }}
                  onPointerDown={(e) => e.stopPropagation()}
                  className="p-1 hover:bg-cyan-500/20 rounded text-cyan-400/60 hover:text-cyan-400 transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <Copy className="w-4 h-4 text-cyan-400/60" />
              </div>
            )}
          </DropdownMenuItem>
        ))}
        <div className="mt-2 pt-2 border-t border-cyan-500/20">
          <button onClick={restore} className="w-full text-center text-xs text-cyan-400/50 hover:text-cyan-400 py-1 transition-colors">
            Restaurar links por defecto
          </button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
