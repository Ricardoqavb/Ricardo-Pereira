import React, { useState, useCallback } from 'react';
import { TheVault } from './components/TheVault';
import { TheLab } from './components/TheLab';
import { TheAssistant } from './components/TheAssistant';
import { WineDatabase, SelectionPath, Product } from './types';

// Initial Empty State
const INITIAL_DATA: WineDatabase = {
  brands: [
    {
      brand_name: "Chateau Lumiere",
      collections: [
        {
          name: "The Celestial Series",
          tier: "Icon",
          products: [
            {
              name: "Nebula Noir",
              tier: "Icon",
              visual_physics: {
                liquid: "Inky purple with a magenta rim, high viscosity.",
                glassware: "Oversized crystal burgundy bowl, ultra-thin rim."
              },
              sensory: "Blackberry jam, smoked vanilla, graphite.",
              narrative: "A dimly lit jazz club in 1920s Paris, velvet curtains in background.",
              lighting: "Cinematic"
            }
          ]
        }
      ]
    }
  ]
};

const App: React.FC = () => {
  const [data, setData] = useState<WineDatabase>(INITIAL_DATA);
  const [selection, setSelection] = useState<SelectionPath | null>({ brandIndex: 0, collectionIndex: 0, productIndex: 0 });

  // --- Handlers ---

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        // Simple validation
        if (json.brands) {
          setData(json);
          setSelection(null);
        } else {
          alert('Invalid JSON structure.');
        }
      } catch (err) {
        alert('Error parsing JSON.');
      }
    };
    reader.readAsText(file);
  };

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "prompt_cellar_export.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  // Get currently selected product
  const getSelectedProduct = (): Product | null => {
    if (!selection) return null;
    const { brandIndex, collectionIndex, productIndex } = selection;
    return data.brands[brandIndex]?.collections[collectionIndex]?.products[productIndex] || null;
  };

  // Update product in global state
  const updateProduct = useCallback((updatedProduct: Product) => {
    if (!selection) return;
    const { brandIndex, collectionIndex, productIndex } = selection;

    setData(prevData => {
      const newData = { ...prevData };
      newData.brands[brandIndex].collections[collectionIndex].products[productIndex] = updatedProduct;
      return newData;
    });
  }, [selection]);

  const handlePartialUpdate = (updates: Partial<Product>) => {
    const current = getSelectedProduct();
    if (!current) return;
    
    // Deep merge for visual_physics if present, otherwise shallow merge
    const merged: Product = {
        ...current,
        ...updates,
        visual_physics: {
            ...current.visual_physics,
            ...(updates.visual_physics || {})
        }
    };
    updateProduct(merged);
  };

  return (
    <div className="flex h-screen w-screen bg-cinema-900 text-cinema-500 font-sans overflow-hidden">
      
      {/* COLUMN A: 20% */}
      <div className="w-1/5 h-full">
        <TheVault 
          data={data} 
          selection={selection} 
          onSelect={setSelection}
          onImport={handleImport}
          onExport={handleExport}
        />
      </div>

      {/* COLUMN B: 50% */}
      <div className="w-1/2 h-full border-r border-cinema-600 relative z-10 shadow-2xl">
        <TheLab 
          product={getSelectedProduct()} 
          onUpdate={updateProduct} 
        />
      </div>

      {/* COLUMN C: 30% */}
      <div className="w-[30%] h-full">
        <TheAssistant 
            product={getSelectedProduct()}
            onApplyUpdate={handlePartialUpdate}
        />
      </div>

    </div>
  );
};

export default App;
