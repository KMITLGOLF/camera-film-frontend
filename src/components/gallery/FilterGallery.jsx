import React, { useState } from 'react';
import { FILTER_CATEGORIES, getFiltersByCategory } from '@/lib/filmFilters';
import { motion } from 'framer-motion';
import { Film, ChevronRight } from 'lucide-react';

export default function FilterGallery({ onSelectFilter }) {
  const [expandedCat, setExpandedCat] = useState(null);

  const categories = FILTER_CATEGORIES.filter(c => c.id !== 'all');

  return (
    <div className="p-4 space-y-3">
      {categories.map(cat => {
        const filters = getFiltersByCategory(cat.id);
        const isExpanded = expandedCat === cat.id;

        return (
          <div key={cat.id} className="bg-card rounded-xl border border-border overflow-hidden">
            <button
              onClick={() => setExpandedCat(isExpanded ? null : cat.id)}
              className="w-full flex items-center justify-between px-4 py-3 hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Film className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">{cat.label}</span>
                <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                  {filters.length}
                </span>
              </div>
              <ChevronRight className={`w-4 h-4 text-muted-foreground transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
            </button>

            {isExpanded && (
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: 'auto' }}
                className="border-t border-border"
              >
                <div className="grid grid-cols-2 gap-2 p-3">
                  {filters.map(filter => (
                    <button
                      key={filter.id}
                      onClick={() => onSelectFilter(filter)}
                      className="text-left p-3 rounded-lg bg-muted/30 hover:bg-muted/60 transition-colors border border-transparent hover:border-border"
                    >
                      <p className="text-xs font-medium text-foreground">{filter.name}</p>
                      <p className="text-[10px] text-primary/70 mt-0.5">{filter.brand}</p>
                      <p className="text-[10px] text-muted-foreground mt-1 line-clamp-2">{filter.description}</p>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        );
      })}
    </div>
  );
}