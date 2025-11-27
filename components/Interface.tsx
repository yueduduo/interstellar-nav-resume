import React, { useState, useEffect, useRef } from 'react';
import { SECTIONS } from '../constants';
import { SectionData, ChatMessage } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Rocket, Terminal, MapPin, Radar } from 'lucide-react';
import { sendMessageToGemini } from '../services/geminiService';
import { Vector3 } from 'three';

interface InterfaceProps {
  currentSectionId: string | null;
  isTraveling: boolean;
  robotPosition: Vector3;
}

const Minimap: React.FC<{ robotPos: Vector3; currentId: string | null }> = ({ robotPos, currentId }) => {
    // Map world coordinates (approx -20 to 20) to minimap size (120px)
    const mapSize = 120;
    const range = 40; // World units range spanning the scene
    const scale = mapSize / range;
    
    const worldToMap = (val: number) => {
        return (val * scale) + (mapSize / 2);
    };

    return (
        <div className="bg-slate-900/80 backdrop-blur-md border border-slate-700 p-2 rounded-lg shadow-lg w-[140px] h-[140px] relative">
            <div className="absolute top-2 left-2 text-[10px] text-slate-400 font-mono flex items-center gap-1">
                <Radar className="w-3 h-3" /> RADAR
            </div>
            {/* Grid Lines */}
            <div className="absolute inset-0 opacity-20 pointer-events-none">
                <div className="absolute top-1/2 left-0 w-full h-[1px] bg-blue-500"></div>
                <div className="absolute left-1/2 top-0 h-full w-[1px] bg-blue-500"></div>
            </div>

            <div className="relative w-full h-full mt-1">
                {SECTIONS.map(s => {
                    const x = worldToMap(s.position[0]);
                    const z = worldToMap(s.position[2]);
                    const isActive = s.id === currentId;
                    return (
                        <div 
                            key={s.id}
                            className={`absolute w-2 h-2 rounded-full transition-all duration-300 ${isActive ? 'bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]' : 'bg-slate-600'}`}
                            style={{ 
                                left: x, 
                                top: z,
                                backgroundColor: isActive ? '#fff' : s.color
                            }}
                            title={s.title}
                        />
                    );
                })}
                {/* Robot Dot */}
                <div 
                    className="absolute w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-b-[8px] border-b-blue-400 z-10"
                    style={{ 
                        left: worldToMap(robotPos.x) - 4, // Center the triangle
                        top: worldToMap(robotPos.z) - 4,
                        transform: `rotate(${Math.atan2(robotPos.x, robotPos.z) * (180/Math.PI)}deg)` // Simple rotation approx
                    }}
                />
            </div>
        </div>
    );
};

export const Interface: React.FC<InterfaceProps> = ({ currentSectionId, isTraveling, robotPosition }) => {
  const [currentData, setCurrentData] = useState<SectionData | undefined>(undefined);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'Systems online. How can I assist you with the candidate\'s profile today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCurrentData(SECTIONS.find(s => s.id === currentSectionId));
  }, [currentSectionId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isChatOpen]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const responseText = await sendMessageToGemini(input);
    
    setMessages(prev => [...prev, { role: 'model', text: responseText }]);
    setLoading(false);
  };

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-4 md:p-8 overflow-hidden">
      
      {/* Header / HUD */}
      <div className="flex justify-between items-start pointer-events-auto">
        <div className="bg-slate-900/80 backdrop-blur-md border border-slate-700 p-4 rounded-lg text-slate-100 shadow-lg max-w-xs">
          <div className="flex items-center gap-2 mb-2">
            <Rocket className="w-5 h-5 text-blue-400" />
            <h1 className="font-bold text-lg tracking-wider">STAR-LOG</h1>
          </div>
          <p className="text-xs text-slate-400">
            STATUS: {isTraveling ? 'WARP DRIVE ACTIVE' : 'ORBIT ESTABLISHED'}
          </p>
          <p className="text-xs text-slate-400">
            LOC: {currentData ? currentData.title.toUpperCase() : 'DEEP SPACE'}
          </p>
        </div>

        {/* Minimap (Top Right) */}
        <Minimap robotPos={robotPosition} currentId={currentSectionId} />
      </div>

      {/* Main Content Card (Center-Right) */}
      <AnimatePresence mode="wait">
        {!isTraveling && currentData && (
          <motion.div
            key={currentData.id}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            className="pointer-events-auto absolute top-1/2 right-4 md:right-12 -translate-y-1/2 w-full max-w-md z-20"
          >
            <div className="bg-slate-950/90 backdrop-blur-xl border border-slate-600 p-6 md:p-8 rounded-2xl shadow-2xl text-white relative overflow-hidden">
              <div 
                className="absolute top-0 left-0 w-1 h-full" 
                style={{ backgroundColor: currentData.color }} 
              />
              
              <div className="flex items-center gap-2 mb-4">
                 <MapPin className="w-5 h-5" style={{ color: currentData.color }} />
                 <h2 className="text-3xl font-bold font-mono">{currentData.title}</h2>
              </div>
              
              <p className="text-lg text-slate-300 mb-6 italic border-b border-slate-800 pb-4">
                {currentData.description}
              </p>
              
              <ul className="space-y-3">
                {currentData.details.map((item, idx) => (
                  <motion.li 
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="flex items-start gap-2 text-slate-200 text-sm md:text-base font-light"
                  >
                    <span className="text-blue-500 mt-1">▹</span>
                    {item}
                  </motion.li>
                ))}
              </ul>

              <div className="mt-6 pt-4 border-t border-slate-800 flex justify-between text-xs text-slate-500 font-mono">
                <span>COORDS: [{currentData.position[0]}, {currentData.position[2]}]</span>
                <span className="text-blue-400 animate-pulse">Waiting for commands...</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Bot Button & Interface (Bottom Right) */}
      <div className="pointer-events-auto absolute bottom-6 right-6 flex flex-col items-end gap-4 z-30">
        <AnimatePresence>
          {isChatOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-slate-900 border border-slate-700 w-80 md:w-96 h-96 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            >
              {/* Chat Header */}
              <div className="bg-slate-800 p-3 flex justify-between items-center border-b border-slate-700">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-green-400" />
                  <span className="text-slate-100 font-bold text-sm">Ship AI Core</span>
                </div>
                <button 
                    onClick={() => setIsChatOpen(false)} 
                    className="text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-950/50">
                {messages.map((msg, idx) => (
                  <div 
                    key={idx} 
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div 
                        className={`max-w-[85%] p-3 rounded-lg text-sm ${
                            msg.role === 'user' 
                            ? 'bg-blue-600 text-white rounded-br-none' 
                            : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700'
                        }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}
                {loading && (
                    <div className="flex justify-start">
                        <div className="bg-slate-800 text-slate-400 text-xs p-2 rounded-lg animate-pulse">
                            Processing query...
                        </div>
                    </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Input Area */}
              <form onSubmit={handleSendMessage} className="p-3 bg-slate-800 border-t border-slate-700 flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about my skills..."
                  className="flex-1 bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                />
                <button 
                    type="submit"
                    disabled={loading || !input.trim()}
                    className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white p-2 rounded-md transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={() => setIsChatOpen(!isChatOpen)}
          className="bg-blue-600 hover:bg-blue-500 text-white p-4 rounded-full shadow-lg transition-transform hover:scale-110 flex items-center justify-center"
        >
          {isChatOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
        </button>
      </div>

      {/* Footer Hint */}
      <div className="pointer-events-auto absolute bottom-6 left-6 text-slate-500 text-xs md:text-sm bg-slate-900/50 px-3 py-1 rounded-full border border-slate-800 backdrop-blur-sm">
         WASD to Move • Hold Middle Mouse to Pan • Left Click to Rotate
      </div>

    </div>
  );
};