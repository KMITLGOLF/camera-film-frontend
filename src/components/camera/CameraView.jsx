import React, { useRef, useEffect, useState, useCallback } from 'react';
// canvasRef removed — canvas is created dynamically in capturePhoto
import { Camera, SwitchCamera, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function CameraView({ filter, onCapture, isActive }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [facingMode, setFacingMode] = useState('environment');
  const [cameraError, setCameraError] = useState(null);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      setCameraError('Camera access denied. Please allow camera permissions.');
    }
  }, [facingMode]);

  useEffect(() => {
    if (isActive) startCamera();
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
    };
  }, [isActive, startCamera]);

  const switchCamera = () => {
    setFacingMode(prev => prev === 'environment' ? 'user' : 'environment');
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video) return;

    // Use actual video dimensions, fallback to display size
    const width = video.videoWidth || video.clientWidth || 1280;
    const height = video.videoHeight || video.clientHeight || 720;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    if (filter.css && filter.css !== '') {
      ctx.filter = filter.css;
    }
    ctx.drawImage(video, 0, 0, width, height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
    onCapture(dataUrl);
  };

  return (
    <div className="relative flex-1 overflow-hidden bg-black">
      {/* Video Feed or Error State */}
      {cameraError ? (
        <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
          <Camera className="w-16 h-16 mx-auto mb-4 text-white/20" />
          <p className="text-white/50 text-sm mb-4">{cameraError}</p>
          <Button variant="outline" onClick={startCamera} className="border-white/20 text-white hover:bg-white/10">
            Allow Camera
          </Button>
        </div>
      ) : (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
          style={{ filter: filter.css || 'none' }}
        />
      )}

      {/* Filter overlay */}
      {!cameraError && filter.overlay && filter.overlay !== 'none' && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: filter.overlay }}
        />
      )}

      {/* Camera Controls — always visible */}
      <div className="absolute bottom-0 inset-x-0 pb-6 pt-16 bg-gradient-to-t from-black/70 to-transparent">
        <div className="flex items-center justify-center gap-10">
          <div className="w-12" />
          {/* Shutter Button */}
          <button
            onPointerDown={(e) => { e.preventDefault(); capturePhoto(); }}
            className="w-[76px] h-[76px] rounded-full border-4 border-white bg-white/20 backdrop-blur-sm
                       flex items-center justify-center active:scale-90 transition-transform duration-100 touch-none"
            style={{ WebkitTapHighlightColor: 'transparent' }}
          >
            <div className="w-[62px] h-[62px] rounded-full bg-white shadow-lg" />
          </button>
          {/* Switch Camera */}
          <button
            onPointerDown={(e) => { e.preventDefault(); switchCamera(); }}
            className="w-12 h-12 rounded-full bg-white/15 backdrop-blur-sm border border-white/30
                       flex items-center justify-center active:scale-90 transition-transform touch-none"
            style={{ WebkitTapHighlightColor: 'transparent' }}
          >
            <SwitchCamera className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>
    </div>
  );
}