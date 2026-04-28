import { X } from "lucide-react";
import { useState, useEffect } from "react";
import { cn } from "../lib/utils";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  keys: { gemini: string; grok: string; deepseek: string };
  onSave: (keys: { gemini: string; grok: string; deepseek: string }) => void;
}

export function SettingsModal({ isOpen, onClose, keys, onSave }: SettingsModalProps) {
  const [localKeys, setLocalKeys] = useState(keys);

  useEffect(() => {
    setLocalKeys(keys);
  }, [keys, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div 
        className="relative w-full max-w-md p-6 bg-[#121212] border border-[#333] rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-xl font-bold mb-6 text-white tracking-tight">API Key Configuration</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block mb-1.5 text-xs font-semibold text-gray-400 tracking-wider uppercase">
              Gemini API Key
            </label>
            <input 
              type="password"
              placeholder="Defaults to AI Studio key if empty..."
              value={localKeys.gemini}
              onChange={(e) => setLocalKeys({...localKeys, gemini: e.target.value})}
              className="w-full bg-[#0a0a0a] border border-[#333] focus:border-[#00FF55] text-white px-3 py-2.5 rounded-lg text-sm transition-colors outline-none font-mono"
            />
          </div>

          <div>
            <label className="block mb-1.5 text-xs font-semibold text-gray-400 tracking-wider uppercase">
              Grok (xAI) API Key
            </label>
            <input 
              type="password"
              placeholder="Optional: xAI key..."
              value={localKeys.grok}
              onChange={(e) => setLocalKeys({...localKeys, grok: e.target.value})}
              className="w-full bg-[#0a0a0a] border border-[#333] focus:border-[#00FF55] text-white px-3 py-2.5 rounded-lg text-sm transition-colors outline-none font-mono"
            />
          </div>

          <div>
            <label className="block mb-1.5 text-xs font-semibold text-gray-400 tracking-wider uppercase">
              DeepSeek API Key
            </label>
            <input 
              type="password"
              placeholder="Optional: DeepSeek key..."
              value={localKeys.deepseek}
              onChange={(e) => setLocalKeys({...localKeys, deepseek: e.target.value})}
              className="w-full bg-[#0a0a0a] border border-[#333] focus:border-[#00FF55] text-white px-3 py-2.5 rounded-lg text-sm transition-colors outline-none font-mono"
            />
          </div>

          <div className="pt-4">
            <button 
              onClick={() => {
                onSave(localKeys);
                onClose();
              }}
              className="w-full bg-[#00FF55] hover:bg-[#00cc44] text-black font-semibold py-2.5 rounded-lg transition-colors"
            >
              Save Configuration
            </button>
          </div>
          
          <p className="text-center text-xs text-gray-500 mt-2">
            Keys are saved locally in your browser.
          </p>
        </div>
      </div>
    </div>
  );
}
