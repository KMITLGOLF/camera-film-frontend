import React from 'react';
import { motion } from 'framer-motion';
import { Download, X, Share2, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PhotoPreview({ imageUrl, filterName, onClose, onRetake }) {
  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `${filterName.replace(/\s/g, '_')}_${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShare = async () => {
    if (navigator.share) {
      const blob = await (await fetch(imageUrl)).blob();
      const file = new File([blob], `${filterName}.jpg`, { type: 'image/jpeg' });
      try {
        await navigator.share({ files: [file], title: `Photo - ${filterName}` });
      } catch { /* user cancelled */ }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black flex flex-col"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-black/80 backdrop-blur-sm">
        <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 transition-colors">
          <X className="w-5 h-5 text-white" />
        </button>
        <div className="text-center">
          <p className="text-white/90 text-sm font-medium">{filterName}</p>
        </div>
        <div className="w-9" />
      </div>

      {/* Image */}
      <div className="flex-1 flex items-center justify-center p-4 overflow-hidden">
        <motion.img
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          src={imageUrl}
          alt="Captured photo"
          className="max-w-full max-h-full object-contain rounded-lg"
        />
      </div>

      {/* Actions */}
      <div className="flex items-center justify-center gap-4 px-6 pb-8 pt-4">
        <Button
          variant="outline"
          onClick={onRetake}
          className="flex-1 h-12 bg-white/5 border-white/15 text-white hover:bg-white/10 gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          Retake
        </Button>
        {navigator.share && (
          <Button
            variant="outline"
            onClick={handleShare}
            className="h-12 w-12 bg-white/5 border-white/15 text-white hover:bg-white/10 p-0"
          >
            <Share2 className="w-4 h-4" />
          </Button>
        )}
        <Button
          onClick={handleDownload}
          className="flex-1 h-12 bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
        >
          <Download className="w-4 h-4" />
          Save
        </Button>
      </div>
    </motion.div>
  );
}