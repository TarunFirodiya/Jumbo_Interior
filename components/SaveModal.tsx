/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';
import { CloseIcon } from './icons';

interface SaveModalProps {
  onClose: () => void;
  onSave: (tags: { home: string; room:string }) => void;
}

const SaveModal: React.FC<SaveModalProps> = ({ onClose, onSave }) => {
  const [homeTag, setHomeTag] = useState('');
  const [roomTag, setRoomTag] = useState('');

  const handleSave = () => {
    onSave({ home: homeTag || 'My Home', room: roomTag || 'My Room' });
  };

  return (
    <div 
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-xl shadow-2xl p-6 md:p-8 w-full max-w-md flex flex-col gap-5 relative"
        onClick={e => e.stopPropagation()}
      >
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
          aria-label="Close modal"
        >
          <CloseIcon className="w-6 h-6" />
        </button>

        <h2 className="text-2xl font-bold text-gray-800 text-center">Save Your Design</h2>
        <p className="text-center text-gray-600 -mt-2">Add tags to organize your saved images in the gallery.</p>
        
        <div className="flex flex-col gap-4">
          <div>
            <label htmlFor="home-tag" className="block text-sm font-medium text-gray-700 mb-1">
              Home Name (e.g., Beach House, City Apartment)
            </label>
            <input
              id="home-tag"
              type="text"
              value={homeTag}
              onChange={(e) => setHomeTag(e.target.value)}
              placeholder="My Home"
              className="w-full bg-gray-50 border border-gray-300 text-gray-800 rounded-lg p-3 text-base focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
            />
          </div>
          <div>
            <label htmlFor="room-tag" className="block text-sm font-medium text-gray-700 mb-1">
              Room Name (e.g., Living Room, Master Bedroom)
            </label>
            <input
              id="room-tag"
              type="text"
              value={roomTag}
              onChange={(e) => setRoomTag(e.target.value)}
              placeholder="My Room"
              className="w-full bg-gray-50 border border-gray-300 text-gray-800 rounded-lg p-3 text-base focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4">
          <button
            onClick={onClose}
            className="text-center bg-white border border-gray-300 text-gray-700 font-semibold py-2 px-5 rounded-lg transition-colors duration-200 hover:bg-gray-100 active:scale-95 text-base"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="bg-blue-600 text-white font-bold py-2 px-6 rounded-lg transition-colors duration-200 hover:bg-blue-700 active:scale-95 text-base"
          >
            Save to Gallery
          </button>
        </div>
      </div>
    </div>
  );
};

export default SaveModal;
