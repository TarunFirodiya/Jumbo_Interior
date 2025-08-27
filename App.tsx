/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/


import React, { useState, useCallback, useRef, useEffect } from 'react';
import { generateEditedImage, generateStyledImage } from './services/geminiService';
import Header from './components/Header';
import Spinner from './components/Spinner';
import StylePanel from './components/StylePanel';
import { UndoIcon, RedoIcon, EyeIcon, BookmarkIcon } from './components/icons';
import StartScreen from './components/StartScreen';
import SaveModal from './components/SaveModal';
import Gallery from './components/Gallery';
import { fileToBase64, dataURLtoFile } from './utils';
import { SavedDesign } from './types';


type Tab = 'style' | 'retouch';

const App: React.FC = () => {
  const [history, setHistory] = useState<File[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [prompt, setPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [editHotspot, setEditHotspot] = useState<{ x: number, y: number } | null>(null);
  const [displayHotspot, setDisplayHotspot] = useState<{ x: number, y: number } | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('style');
  
  const [isComparing, setIsComparing] = useState<boolean>(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState<boolean>(false);
  const [isGalleryOpen, setIsGalleryOpen] = useState<boolean>(false);
  
  const imgRef = useRef<HTMLImageElement>(null);

  const currentImage = history[historyIndex] ?? null;
  const originalImage = history[0] ?? null;

  const [currentImageUrl, setCurrentImageUrl] = useState<string | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);

  // Effect to create and revoke object URLs safely for the current image
  useEffect(() => {
    if (currentImage) {
      const url = URL.createObjectURL(currentImage);
      setCurrentImageUrl(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setCurrentImageUrl(null);
    }
  }, [currentImage]);
  
  // Effect to create and revoke object URLs safely for the original image
  useEffect(() => {
    if (originalImage) {
      const url = URL.createObjectURL(originalImage);
      setOriginalImageUrl(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setOriginalImageUrl(null);
    }
  }, [originalImage]);


  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const addImageToHistory = useCallback((newImageFile: File) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newImageFile);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [history, historyIndex]);

  const handleImageUpload = useCallback((file: File) => {
    setError(null);
    setHistory([file]);
    setHistoryIndex(0);
    setEditHotspot(null);
    setDisplayHotspot(null);
    setActiveTab('style');
  }, []);

  const handleGenerate = useCallback(async () => {
    if (!currentImage) {
      setError('No image loaded to edit.');
      return;
    }
    
    if (!prompt.trim()) {
        setError('Please enter a description for your edit.');
        return;
    }

    if (!editHotspot) {
        setError('Please click on the image to select an area to edit.');
        return;
    }

    setIsLoading(true);
    setError(null);
    
    try {
        const editedImageUrl = await generateEditedImage(currentImage, prompt, editHotspot);
        const newImageFile = dataURLtoFile(editedImageUrl, `edited-${Date.now()}.png`);
        addImageToHistory(newImageFile);
        setEditHotspot(null);
        setDisplayHotspot(null);
    } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
        setError(`Failed to generate the image. ${errorMessage}`);
        console.error(err);
    } finally {
        setIsLoading(false);
    }
  }, [currentImage, prompt, editHotspot, addImageToHistory]);
  
  const handleApplyStyle = useCallback(async (stylePrompt: string) => {
    if (!currentImage) {
      setError('No image loaded to apply a style to.');
      return;
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
        const styledImageUrl = await generateStyledImage(currentImage, stylePrompt);
        const newImageFile = dataURLtoFile(styledImageUrl, `styled-${Date.now()}.png`);
        addImageToHistory(newImageFile);
    } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
        setError(`Failed to apply the style. ${errorMessage}`);
        console.error(err);
    } finally {
        setIsLoading(false);
    }
  }, [currentImage, addImageToHistory]);

  const handleUndo = useCallback(() => {
    if (canUndo) {
      setHistoryIndex(historyIndex - 1);
      setEditHotspot(null);
      setDisplayHotspot(null);
    }
  }, [canUndo, historyIndex]);
  
  const handleRedo = useCallback(() => {
    if (canRedo) {
      setHistoryIndex(historyIndex + 1);
      setEditHotspot(null);
      setDisplayHotspot(null);
    }
  }, [canRedo, historyIndex]);

  const handleReset = useCallback(() => {
    if (history.length > 0) {
      setHistoryIndex(0);
      setError(null);
      setEditHotspot(null);
      setDisplayHotspot(null);
    }
  }, [history]);

  const handleUploadNew = useCallback(() => {
      setHistory([]);
      setHistoryIndex(-1);
      setError(null);
      setPrompt('');
      setEditHotspot(null);
      setDisplayHotspot(null);
  }, []);

  const handleDownload = useCallback(() => {
      if (currentImage) {
          const link = document.createElement('a');
          link.href = URL.createObjectURL(currentImage);
          link.download = `designed-${currentImage.name}`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(link.href);
      }
  }, [currentImage]);
  
  const handleFileSelect = (files: FileList | null) => {
    if (files && files[0]) {
      handleImageUpload(files[0]);
    }
  };

  const handleImageClick = (e: React.MouseEvent<HTMLImageElement>) => {
    if (activeTab !== 'retouch') return;
    
    const img = e.currentTarget;
    const rect = img.getBoundingClientRect();

    const offsetX = e.clientX - rect.left;
    const offsetY = e.clientY - rect.top;
    
    setDisplayHotspot({ x: offsetX, y: offsetY });

    const { naturalWidth, naturalHeight, clientWidth, clientHeight } = img;
    const scaleX = naturalWidth / clientWidth;
    const scaleY = naturalHeight / clientHeight;

    const originalX = Math.round(offsetX * scaleX);
    const originalY = Math.round(offsetY * scaleY);

    setEditHotspot({ x: originalX, y: originalY });
};

  const handleConfirmSave = async (tags: { home: string; room: string }) => {
    if (!originalImage || !currentImage) return;

    try {
        setIsLoading(true);
        const [originalImageB64, generatedImageB64] = await Promise.all([
            fileToBase64(originalImage),
            fileToBase64(currentImage),
        ]);

        const newDesign: SavedDesign = {
            id: Date.now(),
            originalImage: originalImageB64,
            generatedImage: generatedImageB64,
            homeTag: tags.home,
            roomTag: tags.room,
        };

        const existingDesigns: SavedDesign[] = JSON.parse(localStorage.getItem('interiorAiGallery') || '[]');
        localStorage.setItem('interiorAiGallery', JSON.stringify([newDesign, ...existingDesigns]));
        
    } catch (error) {
        console.error("Failed to save design:", error);
        setError("Could not save the design. Please try again.");
    } finally {
        setIsLoading(false);
        setIsSaveModalOpen(false);
    }
  };

  const renderContent = () => {
    if (error) {
       return (
           <div className="text-center animate-fade-in bg-red-100 border border-red-300 p-8 rounded-lg max-w-2xl mx-auto flex flex-col items-center gap-4">
            <h2 className="text-2xl font-bold text-red-800">An Error Occurred</h2>
            <p className="text-md text-red-700">{error}</p>
            <button
                onClick={() => setError(null)}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-6 rounded-lg text-md transition-colors"
              >
                Try Again
            </button>
          </div>
        );
    }
    
    if (!currentImageUrl) {
      return <StartScreen onFileSelect={handleFileSelect} />;
    }

    return (
      <div className="w-full max-w-5xl mx-auto flex flex-col items-center gap-6 animate-fade-in">
        <div className="relative w-full shadow-xl rounded-xl overflow-hidden bg-white/50 border">
            {isLoading && (
                <div className="absolute inset-0 bg-white/80 z-30 flex flex-col items-center justify-center gap-4 animate-fade-in">
                    <Spinner />
                    <p className="text-gray-600">AI is re-imagining your space...</p>
                </div>
            )}
            
            <div className="relative">
                {originalImageUrl && (
                    <img
                        key={originalImageUrl}
                        src={originalImageUrl}
                        alt="Original"
                        className="w-full h-auto object-contain max-h-[60vh] rounded-xl pointer-events-none"
                    />
                )}
                <img
                    ref={imgRef}
                    key={currentImageUrl}
                    src={currentImageUrl}
                    alt="Current"
                    onClick={handleImageClick}
                    className={`absolute top-0 left-0 w-full h-auto object-contain max-h-[60vh] rounded-xl transition-opacity duration-200 ease-in-out ${isComparing ? 'opacity-0' : 'opacity-100'} ${activeTab === 'retouch' ? 'cursor-crosshair' : ''}`}
                />
            </div>

            {displayHotspot && !isLoading && activeTab === 'retouch' && (
                <div 
                    className="absolute rounded-full w-6 h-6 bg-blue-500/50 border-2 border-white pointer-events-none -translate-x-1/2 -translate-y-1/2 z-10"
                    style={{ left: `${displayHotspot.x}px`, top: `${displayHotspot.y}px` }}
                >
                    <div className="absolute inset-0 rounded-full w-6 h-6 animate-ping bg-blue-400"></div>
                </div>
            )}
        </div>
        
        <div className="w-full bg-white border border-gray-200 rounded-lg p-1.5 flex items-center justify-center gap-2 shadow-sm">
            {(['style', 'retouch'] as Tab[]).map(tab => (
                 <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`w-full capitalize font-semibold py-3 px-5 rounded-md transition-all duration-200 text-base ${
                        activeTab === tab 
                        ? 'bg-blue-600 text-white shadow' 
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                >
                    {tab}
                </button>
            ))}
        </div>
        
        <div className="w-full">
            {activeTab === 'retouch' && (
                <div className="flex flex-col items-center gap-4 p-4 bg-white border rounded-lg shadow-sm">
                    <p className="text-md text-gray-600">
                        {editHotspot ? 'Great! Now describe what you want to change.' : 'Click an object on the image to edit it.'}
                    </p>
                    <form onSubmit={(e) => { e.preventDefault(); handleGenerate(); }} className="w-full flex items-center gap-2">
                        <input
                            type="text"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder={editHotspot ? "e.g., 'a modern leather sofa'" : "First click a point on the image"}
                            className="flex-grow bg-gray-50 border border-gray-300 text-gray-800 rounded-lg p-4 text-base focus:ring-2 focus:ring-blue-500 focus:outline-none transition w-full disabled:cursor-not-allowed disabled:opacity-60"
                            disabled={isLoading || !editHotspot}
                        />
                        <button 
                            type="submit"
                            className="bg-blue-600 text-white font-bold py-4 px-8 text-base rounded-lg transition-colors duration-200 hover:bg-blue-700 active:scale-95 disabled:bg-blue-300 disabled:cursor-not-allowed disabled:transform-none"
                            disabled={isLoading || !prompt.trim() || !editHotspot}
                        >
                            Generate
                        </button>
                    </form>
                </div>
            )}
            {activeTab === 'style' && <StylePanel onApplyStyle={handleApplyStyle} isLoading={isLoading} />}
        </div>
        
        <div className="flex flex-wrap items-center justify-center gap-3 mt-4">
            <button 
                onClick={handleUndo}
                disabled={!canUndo}
                className="flex items-center justify-center text-center bg-white border border-gray-300 text-gray-700 font-semibold py-2 px-4 rounded-md transition-colors duration-200 hover:bg-gray-100 active:scale-95 text-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-50"
                aria-label="Undo last action"
            >
                <UndoIcon className="w-4 h-4 mr-2" />
                Undo
            </button>
            <button 
                onClick={handleRedo}
                disabled={!canRedo}
                className="flex items-center justify-center text-center bg-white border border-gray-300 text-gray-700 font-semibold py-2 px-4 rounded-md transition-colors duration-200 hover:bg-gray-100 active:scale-95 text-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-50"
                aria-label="Redo last action"
            >
                <RedoIcon className="w-4 h-4 mr-2" />
                Redo
            </button>
            
            <div className="h-6 w-px bg-gray-300 mx-1 hidden sm:block"></div>

            {canUndo && (
              <button 
                  onMouseDown={() => setIsComparing(true)}
                  onMouseUp={() => setIsComparing(false)}
                  onMouseLeave={() => setIsComparing(false)}
                  onTouchStart={() => setIsComparing(true)}
                  onTouchEnd={() => setIsComparing(false)}
                  className="flex items-center justify-center text-center bg-white border border-gray-300 text-gray-700 font-semibold py-2 px-4 rounded-md transition-colors duration-200 hover:bg-gray-100 active:scale-95 text-sm"
                  aria-label="Press and hold to see original image"
              >
                  <EyeIcon className="w-4 h-4 mr-2" />
                  Compare
              </button>
            )}

            <button 
                onClick={handleReset}
                disabled={!canUndo}
                className="text-center bg-transparent border border-gray-300 text-gray-700 font-semibold py-2 px-4 rounded-md transition-colors duration-200 hover:bg-gray-100 active:scale-95 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Reset
            </button>
            <button 
                onClick={handleUploadNew}
                className="text-center bg-white border border-gray-300 text-gray-700 font-semibold py-2 px-4 rounded-md transition-colors duration-200 hover:bg-gray-100 active:scale-95 text-sm"
            >
                Upload New
            </button>

            <div className="ml-auto flex items-center gap-3">
              {canUndo && (
                  <button 
                      onClick={() => setIsSaveModalOpen(true)}
                      className="flex items-center justify-center bg-white border border-gray-300 text-blue-600 font-bold py-2 px-5 rounded-md transition-colors duration-200 hover:bg-blue-50 hover:border-blue-300 active:scale-95 text-sm"
                      aria-label="Save design to gallery"
                  >
                      <BookmarkIcon className="w-4 h-4 mr-2" />
                      Save
                  </button>
              )}
              <button 
                  onClick={handleDownload}
                  className="bg-green-600 text-white font-bold py-2 px-5 rounded-md transition-colors duration-200 hover:bg-green-700 active:scale-95 text-sm"
              >
                  Download Image
              </button>
            </div>
        </div>
      </div>
    );
  };
  
  return (
    <div className="min-h-screen text-gray-800 flex flex-col">
      <Header onGalleryClick={() => setIsGalleryOpen(true)} />
      <main className={`flex-grow w-full max-w-7xl mx-auto p-4 md:p-8 flex justify-center ${currentImage ? 'items-start' : 'items-center'}`}>
        {renderContent()}
      </main>
      {isSaveModalOpen && (
        <SaveModal 
            onClose={() => setIsSaveModalOpen(false)}
            onSave={handleConfirmSave}
        />
      )}
      {isGalleryOpen && (
          <Gallery onClose={() => setIsGalleryOpen(false)} />
      )}
    </div>
  );
};

export default App;