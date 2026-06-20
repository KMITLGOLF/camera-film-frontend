import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FILTER_CATEGORIES, getFiltersByCategory } from '@/lib/filmFilters';
import { ImagePlus, Film } from 'lucide-react';

export default function FilmSelectScreen({ selectedFilter, onSelectFilter, onUpload }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const filters = getFiltersByCategory(activeCategory);
  const categories = FILTER_CATEGORIES;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, x: -60 }}
      transition={{ duration: 0.25 }}
      className="h-full flex flex-col bg-background"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-12 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
            <Film className="w-4 h-4 text-primary-foreground" />
          </div>
          <h1 className="text-base font-bold font-heading tracking-tight">FilmLab</h1>
        </div>
        <label className="cursor-pointer p-2 rounded-full hover:bg-muted transition-colors">
          <ImagePlus className="w-5 h-5 text-muted-foreground" />
          <input type="file" accept="image/*" onChange={onUpload} className="hidden" />
        </label>
      </div>

      <p className="px-4 text-xs text-muted-foreground mb-3">เลือกฟิล์มแล้วกดเพื่อเปิดกล้อง</p>

      {/* Category Tabs */}
      <div className="flex overflow-x-auto hide-scrollbar gap-1.5 px-4 pb-3">
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-3 py-1.5 rounded-full text-[11px] font-medium whitespace-nowrap transition-all flex-shrink-0
              ${activeCategory === cat.id
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:text-foreground'}`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Film Grid */}
      <div className="flex-1 overflow-y-auto px-4 pb-8">
        <div className="grid grid-cols-3 gap-3">
          {filters.map(filter => {
            const isSelected = selectedFilter?.id === filter.id;
            return (
              <button
                key={filter.id}
                onClick={() => onSelectFilter(filter)}
                className={`flex flex-col items-center gap-2 p-2 rounded-xl transition-all duration-200
                  ${isSelected ? 'bg-primary/10 ring-2 ring-primary' : 'hover:bg-muted/60'}`}
              >
                {/* Preview swatch */}
                <div
                  className={`w-full aspect-square rounded-xl overflow-hidden border-2 transition-all
                    ${isSelected ? 'border-primary' : 'border-border/40'}`}
                >
                  <div
                    className="w-full h-full"
                    style={{
                      background: `linear-gradient(135deg, hsl(${hashCode(filter.id) % 360}, 55%, 52%), hsl(${(hashCode(filter.id) + 80) % 360}, 45%, 38%))`,
                      filter: filter.css || 'none',
                    }}
                  />
                </div>
                <div className="text-center w-full px-0.5">
                  <p className={`text-[11px] font-semibold leading-tight truncate ${isSelected ? 'text-primary' : 'text-foreground'}`}>
                    {filter.name}
                  </p>
                  {filter.brand && (
                    <p className="text-[9px] text-muted-foreground truncate">{filter.brand}</p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

function hashCode(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}