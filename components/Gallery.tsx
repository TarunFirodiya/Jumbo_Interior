/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect } from 'react';
import { SavedDesign } from '../types';
import { CloseIcon, TrashIcon } from './icons';

interface GalleryProps {
  onClose: () => void;
}

const Gallery: React.FC<GalleryProps> = ({ onClose }) => {
  const [designs, setDesigns] = useState<SavedDesign[]>([]);

  useEffect(() => {
    const loadedDesigns = JSON.parse(localStorage.getItem('interiorAiGallery') || '[]');
    setDesigns(loadedDesigns);
  }, []);

  const handleDelete = (id: number) => {
    const updatedDesigns = designs.filter(design => design.id !== id);
    setDesigns(updatedDesigns);
    localStorage.setItem('interiorAiGallery', JSON.stringify(updatedDesigns));
  };

  return (
    <div className="fixed inset-0 bg-gray-50 z-50 animate-fade-in flex flex-col">
      <header className="flex items-center justify-between p-4 border-b bg-white/80 backdrop-blur-sm sticky top-0">
        <h1 className="text-xl font-bold text-gray-800">My Saved Designs</h1>
        <button
          onClick={onClose}
          className="p-2 rounded-full hover:bg-gray-200 transition-colors"
          aria-label="Close gallery"
        >
          <CloseIcon className="w-6 h-6 text-gray-600" />
        </button>
      </header>

      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        {designs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
            <h2 className="text-2xl font-semibold">Your Gallery is Empty</h2>
            <p className="mt-2 max-w-sm">
              Generate a new design and click the 'Save' button to add it here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {designs.map(design => (
              <div key={design.id} className="bg-white border rounded-lg shadow-md overflow-hidden flex flex-col group">
                <div className="relative aspect-video">
                  <img src={design.originalImage} alt="Original Design" className="absolute inset-0 w-full h-full object-cover" />
                  <img src={design.generatedImage} alt="Generated Design" className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300 group-hover:opacity-0" />
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <p className="font-bold text-lg text-gray-800">{design.homeTag}</p>
                  <p className="text-gray-600">{design.roomTag}</p>
                  <div className="mt-auto pt-4 flex justify-end">
                    <button
                      onClick={() => handleDelete(design.id)}
                      className="flex items-center gap-2 text-sm text-red-500 hover:text-red-700 font-semibold py-1 px-2 rounded hover:bg-red-50 transition-colors"
                      aria-label={`Delete design for ${design.homeTag} - ${design.roomTag}`}
                    >
                      <TrashIcon className="w-4 h-4" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Gallery;
