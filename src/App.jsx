import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { ChevronDown, ChevronUp, Monitor, Plus, Radio, Trash2 } from "lucide-react";
import { Button, Input } from "./components/ui";
import StreamWindow from "./components/StreamWindow";
import LiveClock from "./components/LiveClock";
import QuickLinks from "./components/QuickLinks";
import SessionManager from "./components/SessionManager";
import NewsTicker from "./components/NewsTicker";
import { extractVideoId, gridPosition } from "./lib/utils";

const MAX_STREAMS = 6;

export default function App() {
  const [url, setUrl] = useState("");
  const [windows, setWindows] = useState([]);
  const [nextZ, setNextZ] = useState(1);
  const [collapsed, setCollapsed] = useState(false);
  const [syncTrigger, setSyncTrigger] = useState(0);

  const addStream = () => {
    if (!url.trim()) {
      toast.error("Por favor ingresa una URL de YouTube");
      return;
    }
    if (windows.length >= MAX_STREAMS) {
      toast.error(`Máximo ${MAX_STREAMS} streams permitidos`);
      return;
    }
    const videoId = extractVideoId(url);
    if (!videoId) {
      toast.error("URL de YouTube inválida");
      return;
    }
    if (windows.some((w) => w.videoId === videoId)) {
      toast.error("Este stream ya está agregado");
      return;
    }
    const g = gridPosition(windows.length);
    setWindows([
      ...windows,
      { id: Date.now(), videoId, position: { x: g.x, y: g.y }, size: { width: g.width, height: g.height }, zIndex: nextZ },
    ]);
    setNextZ(nextZ + 1);
    setUrl("");
    toast.success("Stream agregado");
  };

  const removeStream = (id) => {
    setWindows(windows.filter((w) => w.id !== id));
    toast.success("Stream cerrado");
  };

  const closeAll = () => {
    setWindows([]);
    toast.success("Todos los streams cerrados");
  };

  const syncAll = () => {
    setSyncTrigger((n) => n + 1);
    toast.success("Sincronizando todos los streams");
  };

  const setPosition = (id, position) => setWindows((ws) => ws.map((w) => (w.id === id ? { ...w, position } : w)));
  const setSize = (id, size) => setWindows((ws) => ws.map((w) => (w.id === id ? { ...w, size } : w)));

  const focus = (id) => {
    const top = Math.max(...windows.map((w) => w.zIndex), 0);
    setWindows(windows.map((w) => (w.id === id ? { ...w, zIndex: top + 1 } : w)));
    setNextZ(top + 2);
  };

  const loadSession = (videoIds, layout) => {
    const next = videoIds.map((videoId, i) => {
      const saved = layout?.find((l) => l.videoId === videoId);
      const g = gridPosition(i);
      return {
        id: Date.now() + i,
        videoId,
        position: saved?.position || { x: g.x, y: g.y },
        size: saved?.size || { width: g.width, height: g.height },
        zIndex: nextZ + i,
      };
    });
    setWindows(next);
    setNextZ(nextZ + videoIds.length);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white overflow-hidden">
      {/* Grilla de fondo */}
      <div className="fixed inset-0 opacity-10 pointer-events-none">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(rgba(0, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 255, 255, 0.1) 1px, transparent 1px)",
            backgroundSize: "50px 50px",
          }}
        />
      </div>
      {/* Halos de luz */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
      </div>

      {/* Panel de control */}
      <motion.div
        className="relative z-50 border-b border-cyan-500/20 bg-[#0a0a0a]/80 backdrop-blur-md overflow-hidden"
        animate={{ height: collapsed ? "56px" : "auto" }}
        transition={{ duration: 0.3 }}
      >
        <div className={collapsed ? "container mx-auto px-4 py-2" : "container mx-auto px-4 py-4"}>
          <div className={collapsed ? "flex items-center justify-between" : "flex items-center justify-between mb-4"}>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg">
                <Monitor className="w-6 h-6 text-white" />
              </div>
              {!collapsed && (
                <div>
                  <h1 className="text-xl font-bold text-cyan-400 tracking-wider">MULTISTREAM COMMAND CENTER</h1>
                  <p className="text-xs text-cyan-400/50">Sistema de Control Multi-Streaming v2.0</p>
                </div>
              )}
            </div>
            <div className="flex items-center gap-4">
              <div className={collapsed ? "hidden sm:block" : ""}>
                <LiveClock />
              </div>
              <div
                className={`flex items-center gap-2 px-3 py-1.5 bg-cyan-500/5 border border-cyan-500/20 rounded-lg ${
                  collapsed ? "hidden sm:flex" : ""
                }`}
              >
                <div className={`w-2 h-2 rounded-full ${windows.length >= MAX_STREAMS ? "bg-red-500 animate-pulse" : "bg-cyan-500"}`} />
                <span className="text-xs text-cyan-400/80 font-mono">
                  {windows.length}/{MAX_STREAMS} ACTIVOS
                </span>
              </div>
              {!collapsed && <SessionManager windows={windows} onLoadSession={loadSession} />}
              {windows.length > 0 && (
                <>
                  <button
                    onClick={syncAll}
                    className="flex items-center gap-2 px-3 py-1.5 bg-green-500/10 hover:bg-green-500/20 border border-green-500/30 rounded-lg transition-all text-xs font-medium text-green-400"
                  >
                    <Radio className="w-3.5 h-3.5" />
                    SYNC ALL
                  </button>
                  {!collapsed && (
                    <button
                      onClick={closeAll}
                      className="flex items-center gap-2 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 rounded-lg transition-all text-xs font-medium text-red-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      CERRAR TODOS
                    </button>
                  )}
                </>
              )}
              <button
                onClick={() => setCollapsed(!collapsed)}
                className="flex items-center gap-2 px-3 py-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 rounded-lg transition-all text-xs font-medium text-cyan-400"
                title={collapsed ? "Expandir controles" : "Colapsar controles"}
              >
                {collapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {!collapsed && (
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <Input
                  type="text"
                  placeholder="INGRESAR URL DE YOUTUBE..."
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addStream()}
                  className="w-full h-12 bg-[#0d0d0d] border-cyan-500/30 text-cyan-100 placeholder:text-cyan-400/30 rounded-lg px-4 text-sm font-mono focus:border-cyan-500/50 focus-visible:ring-cyan-500/20 transition-all duration-300 uppercase"
                />
              </div>
              <QuickLinks />
              <Button
                onClick={addStream}
                disabled={windows.length >= MAX_STREAMS}
                className="h-12 px-6 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/25 disabled:opacity-30 disabled:cursor-not-allowed border border-cyan-400/30"
              >
                <Plus className="w-5 h-5 mr-2" />
                AGREGAR
              </Button>
            </div>
          )}
        </div>
      </motion.div>

      {/* Área de streams */}
      <div className="relative" style={{ height: collapsed ? "calc(100vh - 100px)" : "calc(100vh - 244px)" }}>
        <AnimatePresence>
          {windows.map((w) => (
            <StreamWindow
              key={w.id}
              videoId={w.videoId}
              position={w.position}
              size={w.size}
              zIndex={w.zIndex}
              syncTrigger={syncTrigger}
              onRemove={() => removeStream(w.id)}
              onPositionChange={(p) => setPosition(w.id, p)}
              onSizeChange={(s) => setSize(w.id, s)}
              onFocus={() => focus(w.id)}
            />
          ))}
        </AnimatePresence>
        {windows.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 flex items-center justify-center">
            <div className="text-center max-w-2xl px-4">
              <div className="w-32 h-32 mx-auto mb-6 rounded-2xl bg-cyan-500/5 border border-cyan-500/20 flex items-center justify-center">
                <Monitor className="w-16 h-16 text-cyan-400/30" />
              </div>
              <h3 className="text-2xl font-bold text-cyan-400/50 mb-3 tracking-wide">SISTEMA EN ESPERA</h3>
              <p className="text-cyan-400/30">Ingresa una URL de YouTube en el panel de control para iniciar transmisión</p>
            </div>
          </motion.div>
        )}
      </div>

      <NewsTicker />
    </div>
  );
}
