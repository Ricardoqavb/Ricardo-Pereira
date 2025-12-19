import React from 'react';
import { Product } from '../types';
import { Zap, Droplets, BookOpen, Lightbulb } from 'lucide-react';

interface TheLabProps {
  product: Product | null;
  onUpdate: (updatedProduct: Product) => void;
}

export const TheLab: React.FC<TheLabProps> = ({ product, onUpdate }) => {
  if (!product) {
    return (
      <div className="h-full flex items-center justify-center bg-cinema-900 text-cinema-600 flex-col">
        <WineIconLarge />
        <p className="mt-4">Select a vintage from the Vault to begin analysis.</p>
      </div>
    );
  }

  const handleChange = (field: keyof Product, value: any) => {
    onUpdate({ ...product, [field]: value });
  };

  const handleDeepChange = (parent: keyof Product, key: string, value: string) => {
    // @ts-ignore - dynamic access for visual_physics
    onUpdate({ ...product, [parent]: { ...product[parent], [key]: value } });
  };

  return (
    <div className="h-full flex flex-col bg-cinema-800 text-cinema-500 overflow-y-auto">
      {/* Product Header */}
      <div className="p-8 pb-4 border-b border-cinema-600 bg-gradient-to-b from-cinema-800 to-cinema-900">
        <div className="flex justify-between items-start mb-4">
          <div className="w-3/4">
            <label className="block text-xs uppercase tracking-widest text-cinema-400 mb-1">Product Name</label>
            <input 
              type="text" 
              value={product.name} 
              onChange={(e) => handleChange('name', e.target.value)}
              className="w-full text-3xl font-light bg-transparent border-0 border-b border-cinema-600 focus:border-cinema-300 text-cinema-100 placeholder-cinema-700 px-0 py-1 transition-all"
            />
          </div>
          <div className="w-1/4 pl-4">
             <label className="block text-xs uppercase tracking-widest text-cinema-400 mb-1">Tier</label>
             <select 
               value={product.tier}
               onChange={(e) => handleChange('tier', e.target.value)}
               className="w-full bg-cinema-700 border border-cinema-600 rounded p-2 text-cinema-200 text-sm focus:border-cinema-300"
             >
               <option value="Entry">Entry</option>
               <option value="Premium">Premium</option>
               <option value="Icon">Icon</option>
             </select>
          </div>
        </div>
      </div>

      <div className="p-8 space-y-8">
        
        {/* Visual Physics Section */}
        <section className="bg-cinema-900/50 p-6 rounded-lg border border-cinema-600/50">
          <h3 className="flex items-center text-cinema-300 font-medium mb-4 uppercase tracking-widest text-xs">
            <Droplets className="w-4 h-4 mr-2" /> Visual Physics
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs text-cinema-400 mb-2">Liquid Color & Viscosity</label>
              <textarea 
                rows={3}
                value={product.visual_physics.liquid}
                onChange={(e) => handleDeepChange('visual_physics', 'liquid', e.target.value)}
                className="w-full bg-cinema-800 border border-cinema-600 rounded p-3 text-sm focus:border-cinema-300"
                placeholder="e.g., Deep ruby core, violet rim, slow legs..."
              />
            </div>
            <div>
              <label className="block text-xs text-cinema-400 mb-2">Glassware & Texture</label>
              <textarea 
                rows={3}
                value={product.visual_physics.glassware}
                onChange={(e) => handleDeepChange('visual_physics', 'glassware', e.target.value)}
                className="w-full bg-cinema-800 border border-cinema-600 rounded p-3 text-sm focus:border-cinema-300"
                placeholder="e.g., Crystal Bordeaux glass, slight condensation..."
              />
            </div>
          </div>
        </section>

        {/* Narrative Section */}
        <section className="bg-cinema-900/50 p-6 rounded-lg border border-cinema-600/50">
          <h3 className="flex items-center text-cinema-300 font-medium mb-4 uppercase tracking-widest text-xs">
            <BookOpen className="w-4 h-4 mr-2" /> Narrative & Scene
          </h3>
          <div className="space-y-4">
             <div>
              <label className="block text-xs text-cinema-400 mb-2">Scene Description</label>
              <textarea 
                rows={4}
                value={product.narrative}
                onChange={(e) => handleChange('narrative', e.target.value)}
                className="w-full bg-cinema-800 border border-cinema-600 rounded p-3 text-sm focus:border-cinema-300"
                placeholder="Describe the environment (background, mood, props)..."
              />
            </div>
          </div>
        </section>

        {/* Lighting & Sensory */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           <section className="bg-cinema-900/50 p-6 rounded-lg border border-cinema-600/50">
              <h3 className="flex items-center text-cinema-300 font-medium mb-4 uppercase tracking-widest text-xs">
                <Lightbulb className="w-4 h-4 mr-2" /> Lighting
              </h3>
              <select 
                value={product.lighting}
                onChange={(e) => handleChange('lighting', e.target.value)}
                className="w-full bg-cinema-800 border border-cinema-600 rounded p-2 text-cinema-100 text-sm focus:border-cinema-300"
              >
                <option value="Golden Hour">Golden Hour (Warm, Soft)</option>
                <option value="Studio">Studio (Clean, Controlled)</option>
                <option value="Flash">Flash (High Contrast, Sharp)</option>
                <option value="Cinematic">Cinematic (Moody, Shadowy)</option>
                <option value="Natural">Natural (Diffused, Airy)</option>
              </select>
           </section>

           <section className="bg-cinema-900/50 p-6 rounded-lg border border-cinema-600/50">
              <h3 className="flex items-center text-cinema-300 font-medium mb-4 uppercase tracking-widest text-xs">
                <Zap className="w-4 h-4 mr-2" /> Sensory Profile
              </h3>
              <textarea 
                rows={2}
                value={product.sensory}
                onChange={(e) => handleChange('sensory', e.target.value)}
                className="w-full bg-cinema-800 border border-cinema-600 rounded p-2 text-sm focus:border-cinema-300"
                placeholder="Tasting notes..."
              />
           </section>
        </div>

      </div>
    </div>
  );
};

// SVG Component
const WineIconLarge = () => (
  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 22h8M7 10h10M12 15v7M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5Z" />
  </svg>
);
