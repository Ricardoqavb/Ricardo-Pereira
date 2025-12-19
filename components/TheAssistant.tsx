import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Sparkles, Image as ImageIcon, ExternalLink } from 'lucide-react';
import { Product, ChatMessage } from '../types';
import { geminiService } from '../services/geminiService';

interface TheAssistantProps {
  product: Product | null;
  onApplyUpdate: (updates: Partial<Product>) => void;
}

export const TheAssistant: React.FC<TheAssistantProps> = ({ product, onApplyUpdate }) => {
  // Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'system', content: 'Welcome to the Cellar. Select a product and tell me how you want to refine the visual style.' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Image Gen State
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isImageLoading, setIsImageLoading] = useState(false);
  const [aspectRatio, setAspectRatio] = useState<"1:1" | "9:16" | "16:9" | "3:4">("1:1");
  const [imageSize, setImageSize] = useState<"1K" | "2K" | "4K">("1K");

  // Auto-scroll chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !product) return;

    const userMsg: ChatMessage = { role: 'user', content: inputValue };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsChatLoading(true);

    try {
      const result = await geminiService.chatWithDirector(messages, product, userMsg.content);

      // Add Model Response
      setMessages(prev => [...prev, { 
        role: 'model', 
        content: result.response, 
        groundingUrls: result.groundingUrls 
      }]);

      // Apply updates if any
      if (result.updates && Object.keys(result.updates).length > 0) {
        onApplyUpdate(result.updates);
        // Add a small system note for feedback
        setMessages(prev => [...prev, { role: 'system', content: `Updated ${Object.keys(result.updates!).join(', ')} automatically.` }]);
      }

    } catch (error) {
      setMessages(prev => [...prev, { role: 'system', content: 'Connection Error: Could not reach Gemini.' }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!product) return;
    setIsImageLoading(true);
    setGeneratedImage(null);

    // Construct prompt from JSON
    const prompt = `
      Professional product photography of a bottle of ${product.name} wine (${product.tier} tier).
      Visuals: ${product.visual_physics.liquid}, ${product.visual_physics.glassware}.
      Environment: ${product.narrative}.
      Lighting: ${product.lighting} lighting.
      Cinematic composition, highly detailed, photorealistic, 8k.
    `;

    console.log("Generating with prompt:", prompt);

    try {
      const base64Image = await geminiService.generateImage(prompt, aspectRatio, imageSize);
      if (base64Image) {
        setGeneratedImage(base64Image);
      } else {
        alert("Failed to generate image.");
      }
    } catch (e) {
      alert("Error generating image.");
    } finally {
      setIsImageLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-cinema-900 border-l border-cinema-600">
      
      {/* --- Chat Interface (Top 60%) --- */}
      <div className="flex-1 flex flex-col min-h-0">
        <div className="p-3 border-b border-cinema-600 bg-cinema-800 flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-cinema-300 flex items-center gap-2">
                <Sparkles className="w-3 h-3" /> AI Creative Director
            </h3>
            <span className="text-[10px] text-cinema-400 bg-cinema-700 px-2 py-0.5 rounded">Gemini 3 Pro</span>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div 
                className={`
                  max-w-[90%] rounded-lg p-3 text-sm
                  ${msg.role === 'user' ? 'bg-cinema-600 text-cinema-100' : 'bg-cinema-800 text-cinema-400 border border-cinema-700'}
                  ${msg.role === 'system' ? 'italic text-xs text-cinema-500 bg-transparent border-0 px-0' : ''}
                `}
              >
                {msg.content}
              </div>
              {/* Grounding Sources */}
              {msg.groundingUrls && msg.groundingUrls.length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-1">
                      {msg.groundingUrls.map((url, i) => (
                          <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-[10px] text-cinema-300 hover:underline bg-cinema-800 px-1 rounded border border-cinema-700">
                              <ExternalLink className="w-2 h-2"/> Source {i+1}
                          </a>
                      ))}
                  </div>
              )}
            </div>
          ))}
          {isChatLoading && (
             <div className="flex items-start">
                <div className="bg-cinema-800 p-2 rounded-lg border border-cinema-700">
                    <Loader2 className="w-4 h-4 animate-spin text-cinema-300" />
                </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-3 bg-cinema-800 border-t border-cinema-600">
            <div className="relative">
                <input 
                    type="text"
                    disabled={!product} 
                    placeholder={product ? "Critique the liquid, ask for facts..." : "Select a product..."}
                    className="w-full bg-cinema-900 border border-cinema-600 rounded-md pl-3 pr-10 py-2 text-sm text-cinema-200 focus:border-cinema-300"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                />
                <button 
                    onClick={handleSendMessage}
                    disabled={!product || isChatLoading}
                    className="absolute right-2 top-2 text-cinema-400 hover:text-cinema-300 disabled:opacity-50"
                >
                    <Send className="w-4 h-4" />
                </button>
            </div>
        </div>
      </div>

      {/* --- Fidelity Test / Preview (Bottom 40%) --- */}
      <div className="h-[45%] flex flex-col border-t border-cinema-600 bg-cinema-900">
         <div className="p-3 border-b border-cinema-600 bg-cinema-800 flex justify-between items-center">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-cinema-300 flex items-center gap-2">
                <ImageIcon className="w-3 h-3" /> Fidelity Preview
            </h3>
            {/* Controls */}
            <div className="flex gap-2">
                 <select 
                   className="bg-cinema-900 text-[10px] text-cinema-400 border-cinema-600 rounded"
                   value={aspectRatio}
                   onChange={(e) => setAspectRatio(e.target.value as any)}
                 >
                     <option value="1:1">1:1</option>
                     <option value="3:4">3:4</option>
                     <option value="16:9">16:9</option>
                 </select>
                 <select 
                   className="bg-cinema-900 text-[10px] text-cinema-400 border-cinema-600 rounded"
                   value={imageSize}
                   onChange={(e) => setImageSize(e.target.value as any)}
                 >
                     <option value="1K">1K</option>
                     <option value="2K">2K</option>
                     <option value="4K">4K</option>
                 </select>
            </div>
         </div>
         
         <div className="flex-1 p-4 flex flex-col items-center justify-center bg-black/40 relative overflow-hidden">
             {isImageLoading ? (
                 <div className="text-center">
                     <Loader2 className="w-8 h-8 animate-spin text-cinema-300 mx-auto mb-2" />
                     <p className="text-xs text-cinema-500 animate-pulse">Imagen 3 is dreaming...</p>
                 </div>
             ) : generatedImage ? (
                 <img src={generatedImage} alt="Generated Wine" className="max-h-full max-w-full object-contain shadow-2xl rounded" />
             ) : (
                 <div className="text-center text-cinema-600 opacity-50">
                     <ImageIcon className="w-12 h1-2 mx-auto mb-2 opacity-50" />
                     <p className="text-xs">Preview Area</p>
                 </div>
             )}
         </div>

         <div className="p-3">
             <button 
                onClick={handleGenerateImage}
                disabled={!product || isImageLoading}
                className="w-full bg-cinema-300 hover:bg-yellow-500 text-cinema-900 font-bold py-2 px-4 rounded text-xs uppercase tracking-wider transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
             >
                 Generate Test (Imagen 3)
             </button>
         </div>
      </div>
    </div>
  );
};
