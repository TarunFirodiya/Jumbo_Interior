/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';
import { UploadIcon, MagicWandIcon, PaletteIcon, SunIcon } from './icons';

interface StartScreenProps {
  onFileSelect: (files: FileList | null) => void;
}

const StartScreen: React.FC<StartScreenProps> = ({ onFileSelect }) => {
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFileSelect(e.target.files);
  };

  return (
    <div 
      className={`w-full max-w-5xl mx-auto text-center p-8 transition-all duration-300 rounded-2xl border-2 ${isDraggingOver ? 'bg-blue-50 border-dashed border-blue-400' : 'border-transparent'}`}
      onDragOver={(e) => { e.preventDefault(); setIsDraggingOver(true); }}
      onDragLeave={() => setIsDraggingOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDraggingOver(false);
        onFileSelect(e.dataTransfer.files);
      }}
    >
      <div className="flex flex-col items-center gap-6 animate-fade-in">
        <h1 className="text-5xl font-extrabold tracking-tight text-gray-900 sm:text-6xl md:text-7xl">
          Redesign Your Space with <span className="text-blue-600">AI</span>.
        </h1>
        <p className="max-w-2xl text-lg text-gray-600 md:text-xl">
          Upload a photo of any room and instantly visualize new interior styles. From minimalist to bohemian, bring your dream home to life.
        </p>

        <div className="mt-6 flex flex-col items-center gap-4">
            <label htmlFor="image-upload-start" className="relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-blue-600 rounded-full cursor-pointer hover:bg-blue-700 transition-colors">
                <UploadIcon className="w-6 h-6 mr-3" />
                Upload a Photo
            </label>
            <input id="image-upload-start" type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
            <p className="text-sm text-gray-500">or drag and drop a file</p>
        </div>

        <div className="mt-16 w-full">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="bg-white/50 p-6 rounded-lg border border-gray-200 flex flex-col items-center text-center shadow-sm">
                    <div className="flex items-center justify-center w-12 h-12 bg-gray-100 rounded-full mb-4">
                       <MagicWandIcon className="w-6 h-6 text-blue-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-800">Retouch Objects</h3>
                    <p className="text-gray-600 mt-2">Click on any object in your room—a sofa, a table, a lamp—and change its style, color, or material instantly.</p>
                </div>
                <div className="bg-white/50 p-6 rounded-lg border border-gray-200 flex flex-col items-center text-center shadow-sm">
                    <div className="flex items-center justify-center w-12 h-12 bg-gray-100 rounded-full mb-4">
                       <PaletteIcon className="w-6 h-6 text-blue-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-800">Explore Styles</h3>
                    <p className="text-gray-600 mt-2">Apply professional interior design styles like Minimalist, Modern, or Bohemian to your entire room with a single click.</p>
                </div>
                <div className="bg-white/50 p-6 rounded-lg border border-gray-200 flex flex-col items-center text-center shadow-sm">
                    <div className="flex items-center justify-center w-12 h-12 bg-gray-100 rounded-full mb-4">
                       <SunIcon className="w-6 h-6 text-blue-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-800">Visualize Lighting</h3>
                    <p className="text-gray-600 mt-2">Experiment with different lighting conditions, from warm ambient light to bright, natural daylight, to perfect the mood.</p>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default StartScreen;
