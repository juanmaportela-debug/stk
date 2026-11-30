// Sesiones guardadas en el navegador (reemplaza la entidad `Session` de Base44).
// Forma de cada sesión, igual que en Base44:
// { id, name, video_ids: string[], windows_layout: [{ videoId, position, size }], created_date }
const KEY = "multistream_sessions_v1";

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function write(list) {
  localStorage.setItem(KEY, JSON.stringify(list));
}

const byNewest = (a, b) => (b.created_date || "").localeCompare(a.created_date || "");

export function listSessions() {
  return read().sort(byNewest);
}

export function createSession({ name, video_ids, windows_layout }) {
  const session = {
    id: crypto.randomUUID(),
    name,
    video_ids,
    windows_layout,
    created_date: new Date().toISOString(),
  };
  write([session, ...read()]);
  return session;
}

export function deleteSession(id) {
  write(read().filter((s) => s.id !== id));
}

export function exportSessions() {
  const data = { app: "multistream-command-center", version: 1, exported_at: new Date().toISOString(), sessions: listSessions() };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `sesiones-multistream-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

const isValid = (s) => s && typeof s.name === "string" && Array.isArray(s.video_ids);

// Importa un archivo exportado (o un array de sesiones). Fusiona sin duplicar ids.
// Devuelve cuántas sesiones nuevas se agregaron.
export async function importSessions(file) {
  const parsed = JSON.parse(await file.text());
  const incoming = (Array.isArray(parsed) ? parsed : parsed?.sessions) ?? [];
  if (!Array.isArray(incoming)) throw new Error("Formato inválido");
  const current = read();
  const ids = new Set(current.map((s) => s.id));
  const added = incoming.filter(isValid).filter((s) => !ids.has(s.id)).map((s) => ({
    id: s.id || crypto.randomUUID(),
    name: s.name,
    video_ids: s.video_ids,
    windows_layout: Array.isArray(s.windows_layout) ? s.windows_layout : null,
    created_date: s.created_date || new Date().toISOString(),
  }));
  write([...added, ...current]);
  return added.length;
}
