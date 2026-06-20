import React, { useRef, useCallback } from 'react';
import { Download, X, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

export default function ImageEditor({ imageUrl, filter, onClose }) {
  const canvasRef = useRef(null);

  const handleSave = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.filter = filter.css || 'none';
      ctx.drawImage(img, 0, 0);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `${filter.name.replace(/\s/g, '_')}_${Date.now()}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };
    img.src = imageUrl;
  }, [imageUrl, filter]);

  const handleShare = useCallback(async () => {
    if (!navigator.share) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = async () => {
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.filter = filter.css || 'none';
      ctx.drawImage(img, 0, 0);
      canvas.toBlob(async (blob) => {
        const file = new File([blob], `${filter.name}.jpg`, { type: 'image/jpeg' });
        try { await navigator.share({ files: [file] }); } catch { }
      }, 'image/jpeg', 0.95);
    };
    img.src = imageUrl;
  }, [imageUrl, filter]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex-1 flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-background border-b border-border">
        <button onClick={onClose} className="p-2 rounded-full hover:bg-muted transition-colors">
          <X className="w-5 h-5 text-foreground" />
        </button>
        <p className="text-sm font-medium text-foreground">{filter.name}</p>
        <div className="w-9" />
      </div>

      {/* Image with filter */}
      <div className="flex-1 flex items-center justify-center p-4 bg-black overflow-hidden">
        <div className="relative max-w-full max-h-full">
          <img
            src={imageUrl}
            alt="Edited"
            className="max-w-full max-h-[60vh] object-contain rounded-lg"
            style={{ filter: filter.css || 'none' }}
          />
          {filter.overlay && filter.overlay !== 'none' && (
            <div className="absolute inset-0 rounded-lg pointer-events-none" style={{ background: filter.overlay }} />
          )}
        </div>
      </div>

      <canvas ref={canvasRef} className="hidden" />

      {/* Actions */}
      <div className="flex items-center justify-center gap-3 px-6 py-4 bg-background border-t border-border">
        {navigator.share && (
          <Button
            variant="outline"
            onClick={handleShare}
            className="h-11 w-11 p-0"
          >
            <Share2 className="w-4 h-4" />
          </Button>
        )}
        <Button onClick={handleSave} className="flex-1 h-11 gap-2">
          <Download className="w-4 h-4" />
          Save with Filter
        </Button>
      </div>
    </motion.div>
  );
}