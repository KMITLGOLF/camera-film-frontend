import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Film } from 'lucide-react';

export default function FilterInfo({ filter }) {
  if (!filter || filter.id === 'none') return null;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={filter.id}
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.2 }}
        className="absolute top-16 left-4 right-4 z-10"
      >
        <div className="bg-black/50 backdrop-blur-md rounded-xl px-4 py-2.5 flex items-center gap-3">
          <Film className="w-4 h-4 text-primary flex-shrink-0" />
          <div className="min-w-0">
            <p className="text-white text-xs font-medium leading-tight">
              {filter.brand && <span className="text-primary/80">{filter.brand}</span>}
              {filter.brand && ' · '}
              {filter.name}
            </p>
            <p className="text-white/50 text-[10px] truncate">{filter.description}</p>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}