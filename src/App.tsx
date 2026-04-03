/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  Recycle, 
  Send, 
  Trash2, 
  Loader2, 
  Sparkles, 
  History, 
  MessageSquare,
  ChevronRight,
  Info,
  MapPin,
  ExternalLink,
  Trophy,
  LayoutDashboard,
  X,
  Leaf
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { ImageUpload } from './components/ImageUpload';
import { CameraCapture } from './components/CameraCapture';
import  AnalysisResult  from './components/AnalysisResult';
import { analyzeWaste, chatWithAgent, findRecyclingCenters } from './services/gemini';
import { ChatMessage, WasteAnalysis, GroundingSource } from './types';
import { SustainabilityStats, updateStats } from './components/SustainabilityStats';
import { cn } from './lib/utils';

export default function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isChatting, setIsChatting] = useState(false);
  const [isFindingCenters, setIsFindingCenters] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [statsKey, setStatsKey] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleStatsUpdate = () => setStatsKey(prev => prev + 1);
    window.addEventListener('stats_updated', handleStatsUpdate);
    return () => window.removeEventListener('stats_updated', handleStatsUpdate);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isAnalyzing, isChatting]);

  const handleAnalyze = async () => {
    if (!inputText && !selectedImage) return;

    const userMessage: ChatMessage = {
      role: 'user',
      text: inputText,
      image: selectedImage || undefined,
    };

    setMessages(prev => [...prev, userMessage]);
    setIsAnalyzing(true);
    const currentInput = inputText;
    const currentImage = selectedImage;
    
    setInputText('');
    setSelectedImage(null);

    try {
      const result = await analyzeWaste(currentInput, currentImage || undefined);
      const aiMessage: ChatMessage = {
        role: 'model',
        text: `I've analyzed the waste as **${result.category}**. Here's what you should know:`,
        analysis: result,
      };
      setMessages(prev => [...prev, aiMessage]);
      updateStats(result.category);
    } catch (error) {
      console.error("Analysis failed:", error);
      setMessages(prev => [...prev, {
        role: 'model',
        text: "I'm sorry, I encountered an error while analyzing the waste. Please try again.",
      }]);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleChat = async () => {
    if (!inputText) return;

    const userMessage: ChatMessage = {
      role: 'user',
      text: inputText,
    };

    setMessages(prev => [...prev, userMessage]);
    setIsChatting(true);
    const currentInput = inputText;
    setInputText('');

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text + (m.analysis ? `\n\nAnalysis: ${JSON.stringify(m.analysis)}` : '') }]
      }));

      const response = await chatWithAgent(history, currentInput);
      setMessages(prev => [...prev, {
        role: 'model',
        text: response || "I'm not sure how to respond to that.",
      }]);
    } catch (error) {
      console.error("Chat failed:", error);
      setMessages(prev => [...prev, {
        role: 'model',
        text: "I'm sorry, I encountered an error. Please try again.",
      }]);
    } finally {
      setIsChatting(false);
    }
  };

  const handleFindCenters = async (wasteType?: string) => {
    setIsFindingCenters(true);
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject);
      });

      const { text, sources } = await findRecyclingCenters(
        { lat: position.coords.latitude, lng: position.coords.longitude },
        wasteType
      );

      setMessages(prev => [...prev, {
        role: 'model',
        text: text || "I found some recycling centers near you.",
        sources: sources
      }]);
    } catch (error) {
      console.error("Failed to find centers:", error);
      setMessages(prev => [...prev, {
        role: 'model',
        text: "I couldn't access your location or find nearby centers. Please ensure location permissions are enabled.",
      }]);
    } finally {
      setIsFindingCenters(false);
    }
  };

  const isFirstMessage = messages.length === 0;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-emerald-600 p-2 rounded-lg text-white shadow-emerald-200 shadow-lg">
              <Recycle size={20} />
            </div>
            <div>
              <h1 className="font-bold text-slate-900 leading-tight">WasteSeg AI</h1>
              <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider">Smart Agent</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setShowStats(!showStats)}
              className={cn(
                "p-2 rounded-full transition-all",
                showStats ? "bg-emerald-100 text-emerald-600" : "text-slate-400 hover:text-emerald-500 hover:bg-emerald-50"
              )}
              title="Sustainability Stats"
            >
              <LayoutDashboard size={18} />
            </button>
            <button 
              onClick={() => setMessages([])}
              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
              title="Clear Chat"
            >
              <Trash2 size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* Stats Sidebar/Overlay */}
      <AnimatePresence>
        {showStats && (
          <motion.div
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 300 }}
            className="fixed right-4 top-20 z-20 w-80"
          >
            <div className="relative">
              <button 
                onClick={() => setShowStats(false)}
                className="absolute -top-2 -left-2 p-1 bg-white border border-slate-200 rounded-full shadow-md text-slate-400 hover:text-slate-600 z-30"
              >
                <X size={14} />
              </button>
              <SustainabilityStats key={statsKey} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 flex flex-col overflow-hidden">
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto space-y-6 pb-24 scroll-smooth pr-2"
        >
          {isFirstMessage && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="py-12 text-center space-y-6"
            >
              <div className="inline-flex p-4 bg-emerald-100 text-emerald-600 rounded-full mb-2">
                <Sparkles size={32} />
              </div>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                How can I help you <span className="text-emerald-600">segregate</span> today?
              </h2>
              <p className="text-slate-500 max-w-md mx-auto">
                Upload a photo or describe your waste to get instant classification, disposal guidance, and environmental impact analysis.
              </p>

              <div className="max-w-md mx-auto p-4 bg-white rounded-2xl border border-emerald-100 shadow-sm flex items-start gap-3 text-left">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg shrink-0">
                  <Leaf size={18} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mb-1">Daily Tip</p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {(() => {
                      const tips = [
                        "Rinse your recyclables! Food residue can contaminate an entire batch of recycling.",
                        "Old electronics contain precious metals. Never throw them in the regular trash.",
                        "Composting can reduce your household waste by up to 30%.",
                        "Plastic bags are the #1 contaminant in recycling bins. Take them to special drop-offs.",
                        "Check for the 'Recyclable' symbol, but remember: not all labeled items are accepted locally."
                      ];
                      return tips[new Date().getDate() % tips.length];
                    })()}
                  </p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto mt-8">
                {[
                  "How do I dispose of old batteries?",
                  "Is this pizza box recyclable?",
                  "What to do with electronic waste?",
                  "Can I compost citrus peels?"
                ].map((suggestion, i) => (
                  <button
                    key={i}
                    onClick={() => setInputText(suggestion)}
                    className="text-left p-3 rounded-xl border border-slate-200 bg-white hover:border-emerald-500 hover:shadow-md transition-all group flex items-center justify-between"
                  >
                    <span className="text-sm text-slate-600 group-hover:text-slate-900">{suggestion}</span>
                    <ChevronRight size={14} className="text-slate-300 group-hover:text-emerald-500" />
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          <AnimatePresence mode="popLayout">
            {messages.map((msg, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "flex flex-col gap-2",
                  msg.role === 'user' ? "items-end" : "items-start"
                )}
              >
                <div className={cn(
                  "max-w-[85%] rounded-2xl p-4 shadow-sm",
                  msg.role === 'user' 
                    ? "bg-emerald-600 text-white rounded-tr-none" 
                    : "bg-white border border-slate-200 text-slate-800 rounded-tl-none"
                )}>
                  {msg.image && (
                    <img 
                      src={msg.image} 
                      alt="Uploaded waste" 
                      className="rounded-lg mb-3 max-h-60 w-full object-cover border border-white/20"
                      referrerPolicy="no-referrer"
                    />
                  )}
                  <div className="prose prose-sm max-w-none prose-slate">
                    <ReactMarkdown>{msg.text}</ReactMarkdown>
                  </div>
                  
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Nearby Locations</p>
                      <div className="grid gap-2">
                        {msg.sources.map((source, sIdx) => (
                          <a
                            key={sIdx}
                            href={source.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between p-2 bg-slate-50 hover:bg-emerald-50 rounded-lg border border-slate-100 hover:border-emerald-200 transition-all group"
                          >
                            <div className="flex items-center gap-2">
                              <MapPin size={14} className="text-emerald-500" />
                              <span className="text-xs font-medium text-slate-700 group-hover:text-emerald-700">{source.title}</span>
                            </div>
                            <ExternalLink size={12} className="text-slate-300 group-hover:text-emerald-400" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                
                {msg.analysis && (
                  <div className="w-full max-w-[90%] mt-2 space-y-2">
                    <AnalysisResult analysis={msg.analysis} />
                    <button
                      onClick={() => handleFindCenters(msg.analysis?.category)}
                      className="flex items-center gap-2 px-4 py-2 bg-white border border-emerald-200 text-emerald-600 rounded-xl text-xs font-bold hover:bg-emerald-50 transition-all shadow-sm"
                    >
                      <MapPin size={14} />
                      Find {msg.analysis.category} Recycling Centers
                    </button>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {(isAnalyzing || isChatting || isFindingCenters) && (
            <div className="flex items-center gap-3 text-slate-400 animate-pulse">
              <div className="bg-white p-2 rounded-full border border-slate-200">
                <Loader2 size={16} className="animate-spin text-emerald-500" />
              </div>
              <span className="text-xs font-medium">
                {isAnalyzing ? "Analyzing waste..." : isFindingCenters ? "Locating centers..." : "Thinking..."}
              </span>
            </div>
          )}
        </div>
      </main>

      {/* Input Area */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-4">
        <div className="max-w-4xl mx-auto space-y-4">
          {/* Image Preview / Upload Toggle */}
          <AnimatePresence>
            {(selectedImage || (isFirstMessage && !inputText)) && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <ImageUpload 
                  selectedImage={selectedImage}
                  onImageSelect={setSelectedImage}
                  onClear={() => setSelectedImage(null)}
                  onOpenCamera={() => setIsCameraOpen(true)}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {isCameraOpen && (
            <CameraCapture 
              onCapture={setSelectedImage}
              onClose={() => setIsCameraOpen(false)}
            />
          )}

          <div className="flex items-end gap-2">
            <div className="flex-1 relative bg-slate-100 rounded-2xl border border-slate-200 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all">
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={selectedImage ? "Describe this waste (optional)..." : "Ask about waste or describe it..."}
                className="w-full bg-transparent border-none focus:ring-0 p-4 pr-12 resize-none max-h-32 min-h-[52px] text-sm"
                rows={1}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    selectedImage || messages.some(m => m.analysis) ? handleAnalyze() : handleChat();
                  }
                }}
              />
              <div className="absolute right-2 bottom-2 flex items-center gap-1">
                {!selectedImage && (
                  <button 
                    onClick={() => document.querySelector<HTMLInputElement>('input[type="file"]')?.click()}
                    className="p-2 text-slate-400 hover:text-emerald-600 transition-colors"
                  >
                    <Sparkles size={20} />
                  </button>
                )}
              </div>
            </div>
            
            <button
              onClick={selectedImage || isFirstMessage ? handleAnalyze : handleChat}
              disabled={(!inputText && !selectedImage) || isAnalyzing || isChatting}
              className={cn(
                "p-3.5 rounded-2xl transition-all shadow-lg active:scale-95 disabled:opacity-50 disabled:scale-100",
                selectedImage || isFirstMessage
                  ? "bg-emerald-600 text-white shadow-emerald-200"
                  : "bg-slate-800 text-white shadow-slate-200"
              )}
            >
              {isAnalyzing || isChatting ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <Send size={20} />
              )}
            </button>
          </div>
          
          <div className="flex items-center justify-center gap-4 text-[10px] text-slate-400 font-medium uppercase tracking-widest">
            <span className="flex items-center gap-1"><Info size={10} /> AI can make mistakes</span>
            <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
            <span>Multimodal Agent v1.0</span>
          </div>
        </div>
      </div>
    </div>
  );
}
