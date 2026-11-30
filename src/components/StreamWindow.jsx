import { useEffect, useRef, useState } from "react";
import YouTube from "react-youtube";
import { motion } from "framer-motion";
import { Maximize2, Minimize2, Radio, Volume2, VolumeX, X } from "lucide-react";
import { Slider } from "./ui";

const PLAYER_OPTS = {
  width: "100%",
  height: "100%",
  playerVars: { autoplay: 1, mute: 1, enablejsapi: 1, controls: 1, rel: 0, modestbranding: 1 },
};

export default function StreamWindow({
  videoId,
  onRemove,
  position,
  size,
  onPositionChange,
  onSizeChange,
  zIndex,
  onFocus,
  syncTrigger,
}) {
  const rootRef = useRef(null);
  const playerRef = useRef(null);
  const headerRef = useRef(null);
  const [volume, setVolume] = useState(100);
  const [muted, setMuted] = useState(true);
  const [showVolume, setShowVolume] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [resizing, setResizing] = useState(false);
  const [start, setStart] = useState({ x: 0, y: 0 });
  const [fullscreen, setFullscreen] = useState(false);
  const [beforeFullscreen, setBeforeFullscreen] = useState(null);

  const onReady = (e) => {
    playerRef.current = e.target;
  };

  useEffect(() => {
    const p = playerRef.current;
    if (p && p.setVolume) {
      p.setVolume(volume);
      muted ? p.mute() : p.unMute();
    }
  }, [volume, muted]);

  const syncToLive = () => {
    const p = playerRef.current;
    if (p) {
      p.seekTo(p.getDuration(), true);
      p.playVideo();
      p.setPlaybackRate(1);
    }
  };

  useEffect(() => {
    if (syncTrigger > 0) syncToLive();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [syncTrigger]);

  const onHeaderMouseDown = (e) => {
    if (e.target === headerRef.current || headerRef.current?.contains(e.target)) {
      setDragging(true);
      setStart({ x: e.clientX - position.x, y: e.clientY - position.y });
      onFocus();
      e.preventDefault();
    }
  };

  const onResizeMouseDown = (e) => {
    setResizing(true);
    setStart({ x: e.clientX, y: e.clientY, width: size.width, height: size.height });
    onFocus();
    e.preventDefault();
    e.stopPropagation();
  };

  useEffect(() => {
    if (!dragging) return;
    const move = (e) => {
      const maxX = window.innerWidth - size.width;
      const maxY = window.innerHeight - size.height;
      onPositionChange({
        x: Math.max(0, Math.min(e.clientX - start.x, maxX)),
        y: Math.max(0, Math.min(e.clientY - start.y, maxY)),
      });
    };
    const up = () => setDragging(false);
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", up);
    };
  }, [dragging, start, position, size, onPositionChange]);

  useEffect(() => {
    if (!resizing) return;
    const move = (e) => {
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      onSizeChange({
        width: Math.max(320, Math.min(start.width + dx, window.innerWidth - position.x)),
        height: Math.max(200, Math.min(start.height + dy, window.innerHeight - position.y)),
      });
    };
    const up = () => setResizing(false);
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", up);
    };
  }, [resizing, start, position, size, onSizeChange]);

  const onVolumeChange = (v) => {
    setVolume(v[0]);
    if (v[0] > 0 && muted) setMuted(false);
  };

  const toggleFullscreen = () => {
    if (fullscreen) {
      if (beforeFullscreen) {
        onPositionChange(beforeFullscreen.position);
        onSizeChange(beforeFullscreen.size);
      }
      setFullscreen(false);
    } else {
      setBeforeFullscreen({ position, size });
      onPositionChange({ x: 0, y: 0 });
      onSizeChange({ width: window.innerWidth, height: window.innerHeight });
      setFullscreen(true);
    }
    onFocus();
  };

  return (
    <div
      ref={rootRef}
      className="absolute bg-[#0d0d0d] border border-cyan-500/30 rounded-lg shadow-2xl overflow-hidden"
      style={{
        left: position.x,
        top: position.y,
        width: size.width,
        height: size.height,
        zIndex,
        cursor: dragging ? "grabbing" : "default",
      }}
      onMouseDown={(e) => {
        if (e.target === rootRef.current) onFocus();
      }}
    >
      <div
        ref={headerRef}
        className="h-10 bg-gradient-to-r from-[#0a0a0a] to-[#111] border-b border-cyan-500/20 flex items-center justify-between px-3 cursor-grab active:cursor-grabbing select-none"
        onMouseDown={onHeaderMouseDown}
      >
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="relative flex h-2 w-2 flex-shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600" />
          </div>
          <span className="text-xs text-cyan-400/80 font-medium truncate">STREAM</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={toggleFullscreen}
            className="p-1.5 hover:bg-cyan-500/10 rounded transition-colors group"
            title={fullscreen ? "Exit fullscreen" : "Fullscreen"}
          >
            {fullscreen ? (
              <Minimize2 className="w-3.5 h-3.5 text-cyan-400/60 group-hover:text-cyan-400" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5 text-cyan-400/60 group-hover:text-cyan-400" />
            )}
          </button>
          <button onClick={onRemove} className="p-1.5 hover:bg-red-500/20 rounded transition-colors group">
            <X className="w-3.5 h-3.5 text-red-400/60 group-hover:text-red-400" />
          </button>
        </div>
      </div>

      <div className="relative bg-black" style={{ height: "calc(100% - 90px)" }}>
        {/* Mientras se arrastra, una capa evita que el iframe "se trague" los eventos del mouse */}
        {(dragging || resizing) && <div className="absolute inset-0 z-10" />}
        <YouTube videoId={videoId} opts={PLAYER_OPTS} onReady={onReady} className="w-full h-full" iframeClassName="w-full h-full" />
      </div>

      <div className="h-12 bg-[#0a0a0a] border-t border-cyan-500/20 flex items-center justify-between px-3">
        <button
          onClick={syncToLive}
          className="flex items-center gap-2 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 rounded text-xs font-medium text-red-400 transition-all hover:border-red-500/50 group"
        >
          <Radio className="w-3.5 h-3.5 group-hover:animate-pulse" />
          SYNC TO LIVE
        </button>
        <div className="flex items-center gap-2" onMouseEnter={() => setShowVolume(true)} onMouseLeave={() => setShowVolume(false)}>
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: showVolume ? 80 : 0, opacity: showVolume ? 1 : 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <Slider value={[volume]} onValueChange={onVolumeChange} max={100} step={1} className="w-20" />
          </motion.div>
          <button onClick={() => setMuted(!muted)} className="p-1.5 hover:bg-cyan-500/10 rounded transition-colors group">
            {muted || volume === 0 ? (
              <VolumeX className="w-4 h-4 text-cyan-400/60 group-hover:text-cyan-400" />
            ) : (
              <Volume2 className="w-4 h-4 text-cyan-400/60 group-hover:text-cyan-400" />
            )}
          </button>
        </div>
      </div>

      <div className="absolute bottom-0 right-0 w-4 h-4 cursor-nwse-resize group z-20" onMouseDown={onResizeMouseDown}>
        <div className="absolute bottom-0 right-0 w-3 h-3 border-r-2 border-b-2 border-cyan-500/40 group-hover:border-cyan-400 transition-colors" />
      </div>
    </div>
  );
}
