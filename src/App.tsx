import { useState, useEffect } from "react";
import { Settings, Sparkles, Terminal, Copy, Check, ChevronDown, Rocket, ShieldAlert } from "lucide-react";
import Markdown from "react-markdown";
import { SettingsModal } from "./components/SettingsModal";
import { useDailyLimit } from "./lib/useDailyLimit";
import { generatePrompt, ModelType } from "./lib/api";
import { cn } from "./lib/utils";
import { BootAnimation } from "./components/BootAnimation";
import { AnimatePresence } from "motion/react";

export default function App() {
  const [booting, setBooting] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [keys, setKeys] = useState({ gemini: "", grok: "", deepseek: "" });
  
  const [promptInput, setPromptInput] = useState("");
  const [category, setCategory] = useState("Game");
  const [modelType, setModelType] = useState<ModelType>("gemini");
  
  const [generatedPrompt, setGeneratedPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  
  const { count, limit, increment, canGenerate } = useDailyLimit();

  useEffect(() => {
    const savedKeys = localStorage.getItem("grax_keys");
    if (savedKeys) {
      try {
        setKeys(JSON.parse(savedKeys));
      } catch (e) {
        // ignore
      }
    }
  }, []);

  const handleSaveKeys = (newKeys: { gemini: string; grok: string; deepseek: string }) => {
    setKeys(newKeys);
    localStorage.setItem("grax_keys", JSON.stringify(newKeys));
  };

  const handleGenerate = async () => {
    if (!promptInput.trim()) return;
    if (!canGenerate) {
      setError("Daily limit reached. Come back tomorrow!");
      return;
    }
    
    setError("");
    setGeneratedPrompt("");
    setIsGenerating(true);

    try {
      const result = await generatePrompt({
        model: modelType,
        prompt: promptInput,
        category,
        keys
      });
      
      setGeneratedPrompt(result);
      increment(); // record the limit usage
    } catch (err: any) {
      setError(err.message || "Failed to generate prompt.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    if (!generatedPrompt) return;
    navigator.clipboard.writeText(generatedPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#FAFAFA] font-sans selection:bg-[#00FF55] selection:text-black flex flex-col md:flex-row">
      <AnimatePresence>
        {booting && <BootAnimation key="boot" onComplete={() => setBooting(false)} />}
      </AnimatePresence>
      
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-[#222] bg-[#121212] flex flex-col pt-6 md:h-screen sticky top-0 z-20">
        <div className="px-6 flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#00FF55] text-black font-black flex items-center justify-center text-xl tracking-tighter rounded-xl select-none">
              GX
            </div>
            <h1 className="text-xl font-bold tracking-tight">GRAX GEN</h1>
          </div>
          
          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="p-2 text-gray-400 hover:text-white bg-[#1A1A1A] hover:bg-[#222] rounded-lg transition-colors border border-[#333] md:hidden"
            title="Settings"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-2 hidden md:block">
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 px-2">Studio</div>
          <button className="w-full flex items-center gap-3 px-3 py-2.5 bg-[#1A1A1A] text-white rounded-lg border border-[#333]">
            <Terminal className="w-4 h-4 text-[#00FF55]" />
            <span className="text-sm font-medium">Prompt Lab</span>
          </button>
          
          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="w-full flex items-center gap-3 px-3 py-2.5 bg-transparent text-gray-400 hover:bg-[#1A1A1A] hover:text-white rounded-lg border border-transparent transition-colors"
          >
            <Settings className="w-4 h-4" />
            <span className="text-sm font-medium">API Keys Settings</span>
          </button>
        </nav>

        <div className="p-4 mt-auto">
          <div className="bg-[#1A1A1A] p-4 rounded-xl border border-[#333]">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs text-gray-400 font-semibold uppercase tracking-wide">Daily Limit</span>
              <span className="text-xs text-[#00FF55] font-mono">{count} / {limit}</span>
            </div>
            <div className="h-1.5 w-full bg-[#222] rounded-full overflow-hidden">
              <div 
                className="h-full bg-[#00FF55] transition-all duration-500 ease-in-out" 
                style={{ width: `${(count / limit) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col md:h-screen">
        <header className="h-16 border-b border-[#222] bg-[#0A0A0A]/80 backdrop-blur-md flex justify-between items-center px-6 sticky top-0 z-10 hidden md:flex">
          <h2 className="text-sm font-medium text-gray-400">Prompt Lab</h2>
          
          <div className="flex bg-[#121212] border border-[#333] rounded-lg p-1">
            {(['gemini', 'grok', 'deepseek'] as ModelType[]).map(m => (
              <button
                key={m}
                onClick={() => setModelType(m)}
                className={cn(
                  "px-3 py-1.5 text-xs font-semibold uppercase tracking-wider rounded-md transition-all",
                  modelType === m ? "bg-[#222] text-[#00FF55] shadow-sm" : "text-gray-500 hover:text-white hover:bg-[#1A1A1A]"
                )}
              >
                {m}
              </button>
            ))}
          </div>
        </header>

        {/* Workspace */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 lg:overflow-hidden">
          
          {/* Input Area */}
          <div className="p-6 lg:p-8 flex flex-col border-b lg:border-b-0 lg:border-r border-[#222] lg:overflow-y-auto">
            <div className="mb-6">
              <h1 className="text-3xl font-bold tracking-tight mb-2">Build Prompt</h1>
              <p className="text-gray-400 text-sm">Describe what you want to generate. Grax will structure it powerfully.</p>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Category</label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'Jailbreak', icon: <ShieldAlert className="w-4 h-4" /> },
                    { id: 'Game', icon: <Rocket className="w-4 h-4" /> },
                    { id: 'Custom', icon: <Sparkles className="w-4 h-4" /> },
                  ].map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setCategory(cat.id)}
                      className={cn(
                        "flex flex-col items-center justify-center gap-2 py-4 rounded-xl border transition-all duration-200",
                        category === cat.id 
                          ? "bg-[#1A1A1A] border-[#00FF55] text-white" 
                          : "bg-transparent border-[#333] text-gray-500 hover:border-gray-500 hover:text-white"
                      )}
                    >
                      {cat.icon}
                      <span className="text-sm font-medium">{cat.id}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 flex flex-col">
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Core Request</label>
                <textarea
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  placeholder="e.g. Generate a dark fantasy RPG text game about surviving a plague..."
                  className="w-full flex-1 min-h-[200px] bg-[#121212] border border-[#333] focus:border-[#00FF55] focus:ring-1 focus:ring-[#00FF55]/20 rounded-xl p-4 text-white text-sm resize-none outline-none transition-all placeholder:text-gray-600"
                />
              </div>

              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
                  {error}
                </div>
              )}

              <button
                disabled={!promptInput.trim() || isGenerating}
                onClick={handleGenerate}
                className={cn(
                  "w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-black font-bold uppercase tracking-wider text-sm transition-all shadow-lg",
                  !promptInput.trim() || isGenerating
                    ? "bg-gray-600 cursor-not-allowed opacity-50"
                    : "bg-[#00FF55] hover:bg-[#00cc44] shadow-[#00FF55]/20"
                )}
              >
                {isGenerating ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    Generating...
                  </span>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate Master Prompt
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Output Area */}
          <div className="bg-[#121212] flex flex-col lg:overflow-hidden relative">
            <div className="h-16 flex items-center justify-between px-6 border-b border-[#222] bg-[#0A0A0A]/50 backdrop-blur-md sticky top-0 z-10">
              <h2 className="text-sm font-semibold tracking-wide flex items-center gap-2 text-gray-300">
                <Terminal className="w-4 h-4 text-[#00FF55]" />
                GENERATED OUTPUT
              </h2>
              <button 
                onClick={handleCopy}
                disabled={!generatedPrompt}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors border",
                  !generatedPrompt ? "border-[#333] text-gray-600 cursor-not-allowed" 
                  : copied ? "bg-[#00FF55]/10 border-[#00FF55] text-[#00FF55]"
                  : "bg-[#1A1A1A] border-[#333] text-gray-300 hover:text-white lg:hover:border-gray-500"
                )}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "COPIED" : "COPY TO CLIPBOARD"}
              </button>
            </div>

            <div className="flex-1 p-6 lg:overflow-y-auto bg-[#0a0a0a]">
              {generatedPrompt ? (
                <div className="markdown-body text-gray-300">
                  <Markdown>{generatedPrompt}</Markdown>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-500 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-[#121212] border border-[#222] flex items-center justify-center">
                    <Terminal className="w-6 h-6 text-gray-600" />
                  </div>
                  <p className="text-sm uppercase tracking-widest font-semibold">Ready for input</p>
                </div>
              )}
            </div>
          </div>
          
        </div>
      </main>

      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        keys={keys}
        onSave={handleSaveKeys}
      />
    </div>
  );
}
