import React from 'react';
import { ImagePlus } from 'lucide-react';

export default function ImageUploader({ onImageSelect }) {
  const handleChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => onImageSelect(ev.target.result);
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <label className="cursor-pointer p-2 rounded-full hover:bg-white/10 transition-colors">
      <ImagePlus className="w-5 h-5 text-white" />
      <input type="file" accept="image/*" onChange={handleChange} className="hidden" />
    </label>
  );
}