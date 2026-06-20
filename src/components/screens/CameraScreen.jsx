import React, { useRef, useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft, SwitchCamera, Sun, ZapOff,
  ImagePlus, Copy, Timer, Zap, Camera
} from 'lucide-react';

export default function CameraScreen({ filter, onCapture, onBack }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [facingMode, setFacingMode] = useState('environment');
  const [cameraError, setCameraError] = useState(null);
  const [ev, setEv] = useState(0);
  const [showEvSlider, setShowEvSlider] = useState(false);
  const [focusPoint, setFocusPoint] = useState(null);
  const [flash, setFlash] = useState(false); // shutter flash effect

  const buildFilter = useCallback(() => {
    const base = filter.css || '';
    if (ev === 0) return base;
    const b = (1 + ev * 0.25).toFixed(2);
    return base ? `${base} brightness(${b})` : `brightness(${b})`;
  }, [filter.css, ev]);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch {
      setCameraError(true);
    }
  }, [facingMode]);

  useEffect(() => {
    startCamera();
    return () => { if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop()); };
  }, [startCamera]);

  const switchCamera = () => setFacingMode(p => p === 'environment' ? 'user' : 'environment');

  const capturePhoto = () => {
    // Flash effect
    setFlash(true);
    setTimeout(() => setFlash(false), 150);

    const video = videoRef.current;
    if (!video) return;
    const w = video.videoWidth || 1280;
    const h = video.videoHeight || 720;
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.filter = buildFilter() || 'none';
    ctx.drawImage(video, 0, 0, w, h);
    onCapture(canvas.toDataURL('image/jpeg', 0.95));
  };

  const handleTap = (e) => {
    if (showEvSlider) { setShowEvSlider(false); return; }
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.touches?.[0]?.clientX ?? e.clientX) - rect.left) / rect.width * 100;
    const y = ((e.touches?.[0]?.clientY ?? e.clientY) - rect.top) / rect.height * 100;
    setFocusPoint({ x, y });
    setTimeout(() => setFocusPoint(null), 1000);
  };

  const evLabel = ev === 0 ? '0' : ev > 0 ? `+${ev}` : `${ev}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 40 }}
      transition={{ duration: 0.25 }}
      className="h-full flex flex-col bg-black"
    >
      {/* ── Viewfinder ── */}
      <div
        className="relative flex-1 overflow-hidden"
        onClick={handleTap}
        onTouchStart={handleTap}
      >
        {cameraError ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-3">
            <ZapOff className="w-12 h-12 text-white/20" />
            <p className="text-white/40 text-sm text-center px-8">ไม่สามารถเปิดกล้องได้<br />กรุณาอนุญาตการใช้กล้อง</p>
            <button onClick={startCamera} className="mt-2 px-4 py-2 rounded-full border border-white/20 text-white/60 text-sm">
              ลองใหม่
            </button>
          </div>
        ) : (
          <video
            ref={videoRef}
            autoPlay playsInline muted
            className="w-full h-full object-cover"
            style={{ filter: buildFilter() || 'none' }}
          />
        )}

        {/* Color overlay */}
        {filter.overlay && filter.overlay !== 'none' && (
          <div className="absolute inset-0 pointer-events-none" style={{ background: filter.overlay }} />
        )}

        {/* Shutter flash */}
        <AnimatePresence>
          {flash && (
            <motion.div
              initial={{ opacity: 0.7 }}
              animate={{ opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="absolute inset-0 bg-white pointer-events-none z-30"
            />
          )}
        </AnimatePresence>

        {/* Focus square */}
        {focusPoint && (
          <div
            className="absolute w-14 h-14 border-2 border-yellow-400 pointer-events-none"
            style={{
              left: `${focusPoint.x}%`,
              top: `${focusPoint.y}%`,
              transform: 'translate(-50%, -50%)',
              animation: 'focusPulse 0.25s ease-out',
            }}
          />
        )}

        {/* ── Top bar ── */}
        <div className="absolute top-0 inset-x-0 flex items-center justify-between px-4 pt-12 pb-3">
          <button
            onPointerDown={(e) => { e.stopPropagation(); e.preventDefault(); onBack(); }}
            className="w-9 h-9 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center"
            style={{ WebkitTapHighlightColor: 'transparent' }}
          >
            <ChevronLeft className="w-5 h-5 text-white" />
          </button>

          {/* Film name */}
          <div className="px-3 py-1 rounded-full bg-black/40 backdrop-blur-sm">
            <p className="text-white/90 text-xs font-medium">{filter.name}</p>
          </div>

          {/* EV toggle */}
          <button
            onPointerDown={(e) => { e.stopPropagation(); e.preventDefault(); setShowEvSlider(p => !p); }}
            className="w-9 h-9 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center"
            style={{ WebkitTapHighlightColor: 'transparent' }}
          >
            <Sun className={`w-4 h-4 ${showEvSlider ? 'text-yellow-400' : 'text-white'}`} />
          </button>
        </div>

        {/* ── EV row (center of screen) ── */}
        <AnimatePresence>
          {showEvSlider && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute bottom-6 inset-x-0 flex flex-col items-center gap-3 pointer-events-none"
              style={{ pointerEvents: 'none' }}
            >
              {/* EV pill */}
              <div className="flex items-center gap-3 bg-black/50 backdrop-blur-md rounded-full px-5 py-2.5 pointer-events-auto"
                onClick={(e) => e.stopPropagation()}
                onTouchStart={(e) => e.stopPropagation()}
              >
                <Sun className="w-4 h-4 text-white/60 flex-shrink-0" />
                {/* Numeric display */}
                <span className="text-white text-sm font-mono w-8 text-center">{evLabel}</span>
                {/* Horizontal slider */}
                <input
                  type="range"
                  min={-2} max={2} step={0.5}
                  value={ev}
                  onChange={(e) => setEv(parseFloat(e.target.value))}
                  className="w-40 accent-blue-400 cursor-pointer"
                />
                <span className="text-white/40 text-xs font-mono">EV</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Bottom UI (dark bar) ── */}
      <div className="bg-black flex flex-col items-center pt-3 pb-8 gap-4">

        {/* Toolbar row */}
        <div className="flex items-center justify-around w-full px-8">
          <button className="flex flex-col items-center gap-1 opacity-70 hover:opacity-100 transition-opacity" onPointerDown={(e) => e.preventDefault()}>
            <ImagePlus className="w-6 h-6 text-white" />
          </button>
          <button className="flex flex-col items-center gap-1 opacity-70 hover:opacity-100 transition-opacity" onPointerDown={(e) => e.preventDefault()}>
            <Copy className="w-6 h-6 text-white" />
          </button>
          <button className="flex flex-col items-center gap-1 opacity-70 hover:opacity-100 transition-opacity" onPointerDown={(e) => e.preventDefault()}>
            <Timer className="w-6 h-6 text-white" />
          </button>
          <button className="flex flex-col items-center gap-1 opacity-70 hover:opacity-100 transition-opacity" onPointerDown={(e) => e.preventDefault()}>
            <Zap className="w-6 h-6 text-white" />
          </button>
          <button
            onPointerDown={(e) => { e.preventDefault(); switchCamera(); }}
            className="flex flex-col items-center gap-1 opacity-70 hover:opacity-100 transition-opacity"
            style={{ WebkitTapHighlightColor: 'transparent' }}
          >
            <SwitchCamera className="w-6 h-6 text-white" />
          </button>
        </div>

        {/* Shutter row */}
        <div className="flex items-center justify-between w-full px-8">
          {/* Last photo thumbnail placeholder */}
          <div className="w-14 h-14 rounded-xl bg-white/10 border border-white/10 overflow-hidden flex items-center justify-center">
            <Camera className="w-6 h-6 text-white/20" />
          </div>

          {/* Shutter button — vintage style: outer ring is blue, inner dark */}
          <button
            onPointerDown={(e) => { e.preventDefault(); capturePhoto(); }}
            className="w-[76px] h-[76px] rounded-full flex items-center justify-center active:scale-90 transition-transform duration-100 touch-none"
            style={{
              WebkitTapHighlightColor: 'transparent',
              boxShadow: '0 0 0 3px #3b82f6',
              background: '#111',
            }}
          >
            <div className="w-[62px] h-[62px] rounded-full bg-white/90" />
          </button>

          {/* Vintage camera icon */}
          <button
            onPointerDown={(e) => { e.preventDefault(); onBack(); }}
            className="w-14 h-14 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center"
            style={{ WebkitTapHighlightColor: 'transparent' }}
          >
            {/* Vintage camera SVG */}
            <svg viewBox="0 0 32 32" fill="none" className="w-9 h-9">
              <rect x="3" y="9" width="26" height="18" rx="3" fill="#888" />
              <rect x="5" y="6" width="8" height="4" rx="1.5" fill="#666" />
              <circle cx="16" cy="18" r="6" fill="#333" stroke="#aaa" strokeWidth="1.5" />
              <circle cx="16" cy="18" r="3.5" fill="#222" stroke="#999" strokeWidth="1" />
              <circle cx="24" cy="12" r="1.5" fill="#555" />
            </svg>
          </button>
        </div>
      </div>

      <style>{`
        @keyframes focusPulse {
          0% { opacity: 1; transform: translate(-50%,-50%) scale(1.4); }
          100% { opacity: 1; transform: translate(-50%,-50%) scale(1); }
        }
      `}</style>
    </motion.div>
  );
}