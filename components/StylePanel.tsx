/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';

interface StylePanelProps {
  onApplyStyle: (prompt: string) => void;
  isLoading: boolean;
}

const StylePanel: React.FC<StylePanelProps> = ({ onApplyStyle, isLoading }) => {
  const [selectedPresetPrompt, setSelectedPresetPrompt] = useState<string | null>(null);
  const [customPrompt, setCustomPrompt] = useState('');

  const presets = [
    { name: 'Minimalist', prompt: 'Redesign this room in a minimalist style, with clean lines, a neutral color palette (white, beige, grey), and simple, functional furniture. Remove clutter.' },
    { name: 'Modern', prompt: 'Transform this room with a modern interior design style. Use a neutral color palette with pops of color, sleek furniture with clean lines, and natural materials like wood and stone.' },
    { name: 'Bohemian', prompt: 'Redesign this room in a bohemian style. Use a mix of patterns, textures, and earthy colors. Include eclectic furniture, plants, and natural elements.' },
    { name: 'Industrial', prompt: 'Give this room an industrial-style makeover. Expose structural elements like brick or pipes, use a neutral color scheme, and incorporate metal and wood furniture.' },
  ];
  
  const activePrompt = selectedPresetPrompt || customPrompt;

  const handlePresetClick = (prompt: string) => {
    setSelectedPresetPrompt(prompt);
    setCustomPrompt('');
  };
  
  const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCustomPrompt(e.target.value);
    setSelectedPresetPrompt(null);
  };

  const handleApply = () => {
    if (activePrompt) {
      onApplyStyle(activePrompt);
    }
  };

  return (
    <div className="w-full bg-white border border-gray-200 rounded-lg p-4 flex flex-col gap-4 animate-fade-in shadow-sm">
      <h3 className="text-lg font-semibold text-center text-gray-700">Redesign the Entire Room</h3>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {presets.map(preset => (
          <button
            key={preset.name}
            onClick={() => handlePresetClick(preset.prompt)}
            disabled={isLoading}
            className={`w-full text-center bg-gray-100 border text-gray-700 font-semibold py-3 px-4 rounded-md transition-colors duration-200 ease-in-out hover:bg-gray-200 hover:border-gray-300 active:scale-95 text-sm disabled:opacity-50 disabled:cursor-not-allowed ${selectedPresetPrompt === preset.prompt ? 'ring-2 ring-offset-1 ring-blue-500 border-blue-400' : 'border-gray-200'}`}
          >
            {preset.name}
          </button>
        ))}
      </div>

      <input
        type="text"
        value={customPrompt}
        onChange={handleCustomChange}
        placeholder="Or describe a custom style (e.g., 'A cozy cabin style with a fireplace')"
        className="flex-grow bg-gray-50 border border-gray-300 text-gray-800 rounded-lg p-4 focus:ring-2 focus:ring-blue-500 focus:outline-none transition w-full disabled:cursor-not-allowed disabled:opacity-60 text-base"
        disabled={isLoading}
      />
      
      {activePrompt && (
        <div className="animate-fade-in flex flex-col gap-4 pt-2">
          <button
            onClick={handleApply}
            className="w-full bg-blue-600 text-white font-bold py-4 px-6 rounded-lg transition-colors duration-200 hover:bg-blue-700 active:scale-95 text-base disabled:bg-blue-300 disabled:shadow-none disabled:cursor-not-allowed disabled:transform-none"
            disabled={isLoading || !activePrompt.trim()}
          >
            Apply Style
          </button>
        </div>
      )}
    </div>
  );
};

export default StylePanel;
