import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { Download, Folder, Play, Save, Trash2, Upload, X } from "lucide-react";
import { Button, Input } from "./ui";
import { createSession, deleteSession, exportSessions, importSessions, listSessions } from "../lib/sessions";

export default function SessionManager({ windows, onLoadSession }) {
  const [saveOpen, setSaveOpen] = useState(false);
  const [name, setName] = useState("");
  const [listOpen, setListOpen] = useState(false);
  const [sessions, setSessions] = useState(() => listSessions());
  const fileRef = useRef(null);

  const refresh = () => setSessions(listSessions());

  const save = () => {
    if (!name.trim()) {
      toast.error("Ingresa un nombre para la sesión");
      return;
    }
    if (windows.length === 0) {
      toast.error("No hay streams para guardar");
      return;
    }
    try {
      createSession({
        name,
        video_ids: windows.map((w) => w.videoId),
        windows_layout: windows.map((w) => ({ videoId: w.videoId, position: w.position, size: w.size })),
      });
      refresh();
      toast.success("Sesión guardada exitosamente");
      setSaveOpen(false);
      setName("");
    } catch {
      toast.error("Error al guardar la sesión");
    }
  };

  const load = (s) => {
    onLoadSession(s.video_ids, s.windows_layout || null);
    setListOpen(false);
    toast.success(`Sesión "${s.name}" cargada`);
  };

  const remove = (e, id) => {
    e.stopPropagation();
    try {
      deleteSession(id);
      refresh();
      toast.success("Sesión eliminada");
    } catch {
      toast.error("Error al eliminar la sesión");
    }
  };

  const onExport = () => {
    if (sessions.length === 0) {
      toast.error("No hay sesiones para exportar");
      return;
    }
    exportSessions();
    toast.success(`${sessions.length} sesión(es) exportada(s)`);
  };

  const onImport = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const added = await importSessions(file);
      refresh();
      toast.success(added > 0 ? `${added} sesión(es) importada(s)` : "No había sesiones nuevas para importar");
    } catch {
      toast.error("El archivo no es un JSON de sesiones válido");
    }
  };

  return (
    <div className="flex gap-2">
      <Button
        onClick={() => setSaveOpen(true)}
        disabled={windows.length === 0}
        className="h-12 px-4 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20 transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed font-medium"
      >
        <Save className="w-4 h-4 mr-2" />
        GUARDAR
      </Button>
      <Button
        onClick={() => {
          refresh();
          setListOpen(!listOpen);
        }}
        className="h-12 px-4 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20 transition-all duration-300 font-medium"
      >
        <Folder className="w-4 h-4 mr-2" />
        SESIONES
      </Button>

      {/* Los modales van en un portal: el panel superior usa backdrop-blur, que recortaría un overlay `fixed`. */}
      {createPortal(
      <AnimatePresence>
        {saveOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
            onClick={() => setSaveOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#0d0d0d] border border-cyan-500/30 rounded-xl p-6 max-w-md w-full shadow-2xl shadow-cyan-500/10"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-cyan-400 tracking-wide">GUARDAR SESIÓN</h3>
                <button onClick={() => setSaveOpen(false)} className="p-1 hover:bg-cyan-500/10 rounded transition-colors">
                  <X className="w-5 h-5 text-cyan-400/60" />
                </button>
              </div>
              <p className="text-cyan-400/50 text-sm mb-4">
                Guardando {windows.length} stream{windows.length !== 1 ? "s" : ""}
              </p>
              <Input
                type="text"
                placeholder="NOMBRE DE LA SESIÓN..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && save()}
                className="w-full h-12 bg-[#0a0a0a] border-cyan-500/30 text-cyan-100 placeholder:text-cyan-400/30 rounded-lg px-4 mb-4 font-mono text-sm uppercase"
                autoFocus
              />
              <div className="flex gap-3">
                <Button
                  onClick={() => setSaveOpen(false)}
                  className="flex-1 bg-transparent border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10"
                >
                  CANCELAR
                </Button>
                <Button
                  onClick={save}
                  className="flex-1 text-white bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 border border-cyan-400/30"
                >
                  <Save className="w-4 h-4 mr-2" />
                  GUARDAR
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
      document.body
      )}

      {createPortal(
      <AnimatePresence>
        {listOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
            onClick={() => setListOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#0d0d0d] border border-cyan-500/30 rounded-xl p-6 max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col shadow-2xl shadow-cyan-500/10"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6 gap-3">
                <h3 className="text-lg font-bold text-cyan-400 tracking-wide">SESIONES GUARDADAS</h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={onExport}
                    title="Descargar todas las sesiones como archivo JSON"
                    className="flex items-center gap-1.5 px-2.5 py-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 rounded-lg text-xs font-medium text-cyan-400 transition-all"
                  >
                    <Download className="w-3.5 h-3.5" />
                    EXPORTAR
                  </button>
                  <button
                    onClick={() => fileRef.current?.click()}
                    title="Cargar sesiones desde un archivo JSON"
                    className="flex items-center gap-1.5 px-2.5 py-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 rounded-lg text-xs font-medium text-cyan-400 transition-all"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    IMPORTAR
                  </button>
                  <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={onImport} />
                  <button onClick={() => setListOpen(false)} className="p-1 hover:bg-cyan-500/10 rounded transition-colors">
                    <X className="w-5 h-5 text-cyan-400/60" />
                  </button>
                </div>
              </div>
              <div className="overflow-y-auto flex-1 space-y-3">
                {sessions.length === 0 ? (
                  <div className="text-center py-12">
                    <Folder className="w-12 h-12 text-cyan-400/20 mx-auto mb-3" />
                    <p className="text-cyan-400/40 font-medium">NO HAY SESIONES GUARDADAS</p>
                    <p className="text-cyan-400/30 text-sm mt-1">Guarda tu configuración actual para acceder rápidamente después</p>
                  </div>
                ) : (
                  sessions.map((s) => (
                    <motion.div
                      key={s.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="group bg-cyan-500/5 border border-cyan-500/20 rounded-lg p-4 hover:bg-cyan-500/10 hover:border-cyan-500/30 transition-all duration-300 cursor-pointer"
                      onClick={() => load(s)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h4 className="text-cyan-400 font-medium mb-1 flex items-center gap-2">
                            <Play className="w-4 h-4 text-cyan-400" />
                            {s.name}
                          </h4>
                          <p className="text-cyan-400/50 text-sm">
                            {s.video_ids?.length || 0} stream{s.video_ids?.length !== 1 ? "s" : ""}
                          </p>
                        </div>
                        <button
                          onClick={(e) => remove(e, s.id)}
                          className="p-2 hover:bg-red-500/20 rounded transition-all duration-300 opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 className="w-4 h-4 text-red-400" />
                        </button>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
      document.body
      )}
    </div>
  );
}
