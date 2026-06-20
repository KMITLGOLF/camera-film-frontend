import React, { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { FILM_FILTERS } from '@/lib/filmFilters';
import FilmSelectScreen from '@/components/screens/FilmSelectsScreem';
import CameraScreen from '@/components/screens/CameraScreen';
import PhotoPreview from '@/components/camera/PhotoPreview';
import ImageEditor from '@/components/camera/ImageEditor';

export default function Home() {
  const [screen, setScreen] = useState('select'); // select | camera | edit
  const [selectedFilter, setSelectedFilter] = useState(FILM_FILTERS[1]);
  const [capturedPhoto, setCapturedPhoto] = useState(null);
  const [uploadedImage, setUploadedImage] = useState(null);

  const handlePickFilter = (filter) => {
    setSelectedFilter(filter);
    setScreen('camera');
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setUploadedImage(ev.target.result);
      setScreen('edit');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="h-[100dvh] bg-black overflow-hidden">
      <AnimatePresence mode="wait">
        {screen === 'select' && (
          <FilmSelectScreen
            key="select"
            selectedFilter={selectedFilter}
            onSelectFilter={handlePickFilter}
            onUpload={handleImageUpload}
          />
        )}

        {screen === 'camera' && (
          <CameraScreen
            key="camera"
            filter={selectedFilter}
            onCapture={setCapturedPhoto}
            onBack={() => setScreen('select')}
          />
        )}

        {screen === 'edit' && uploadedImage && (
          <ImageEditor
            key="edit"
            imageUrl={uploadedImage}
            filter={selectedFilter}
            onClose={() => { setUploadedImage(null); setScreen('select'); }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {capturedPhoto && (
          <PhotoPreview
            imageUrl={capturedPhoto}
            filterName={selectedFilter.name}
            onClose={() => setCapturedPhoto(null)}
            onRetake={() => setCapturedPhoto(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}