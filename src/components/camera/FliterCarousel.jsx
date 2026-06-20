import React, { useRef, useEffect } from 'react';
import { FILTER_CATEGORIES, getFiltersByCategory } from '@/lib/filmFilters';
import { motion, AnimatePresence } from 'framer-motion';

export default function FilterCarousel({ activeCategory, setActiveCategory, selectedFilter, onSelectFilter }) {
  const scrollRef = useRef(null);
  const filters = getFiltersByCategory(activeCategory);

  useEffect(() => {
    if (scrollRef.current) {
      const activeEl = scrollRef.current.querySelector('[data-active="true"]');
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    }
  }, [selectedFilter]);

  return (
    <div className="bg-background/95 backdrop-blur-xl border-t border-border">
      {/* Category tabs */}
      <div className="flex overflow-x-auto hide-scrollbar gap-1 px-3 py-2 border-b border-border/50">
        {FILTER_CATEGORIES.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-3 py-1.5 rounded-full text-[11px] font-medium tracking-wide whitespace-nowrap transition-all duration-200
              ${activeCategory === cat.id
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'}`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Filter scroll */}
      <div
        ref={scrollRef}
        className="flex overflow-x-auto hide-scrollbar gap-2 px-3 py-3"
      >
        <AnimatePresence mode="popLayout">
          {filters.map(filter => {
            const isActive = selectedFilter.id === filter.id;
            return (
              <motion.button
                key={filter.id}
                data-active={isActive}
                layout
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.2 }}
                onClick={() => onSelectFilter(filter)}
                className={`flex-shrink-0 flex flex-col items-center gap-1.5 transition-all duration-200`}
              >
                {/* Filter preview circle */}
                <div
                  className={`w-14 h-14 rounded-xl overflow-hidden border-2 transition-all duration-200
                    ${isActive ? 'border-primary shadow-lg shadow-primary/20 scale-110' : 'border-border/50 hover:border-border'}`}
                >
                  <div
                    className="w-full h-full"
                    style={{
                      background: filter.id === 'none'
                        ? 'linear-gradient(135deg, #667eea, #764ba2)'
                        : `linear-gradient(135deg, hsl(${hashCode(filter.id) % 360}, 60%, 50%), hsl(${(hashCode(filter.id) + 60) % 360}, 50%, 40%))`,
                      filter: filter.css || 'none',
                    }}
                  />
                </div>
                {/* Filter name */}
                <div className="text-center w-16">
                  <p className={`text-[10px] leading-tight font-medium truncate
                    ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
                    {filter.name}
                  </p>
                  {filter.brand && (
                    <p className="text-[8px] text-muted-foreground/60 truncate">{filter.brand}</p>
                  )}
                </div>
              </motion.button>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}

function hashCode(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}