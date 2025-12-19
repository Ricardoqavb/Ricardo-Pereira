import React, { useState } from 'react';
import { Folder, FolderOpen, Wine, Plus, Trash2, Search, FileJson } from 'lucide-react';
import { WineDatabase, SelectionPath } from '../types';

interface TheVaultProps {
  data: WineDatabase;
  selection: SelectionPath | null;
  onSelect: (path: SelectionPath) => void;
  onImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onExport: () => void;
}

export const TheVault: React.FC<TheVaultProps> = ({ 
  data, 
  selection, 
  onSelect,
  onImport,
  onExport
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  // Helper to check if a path is selected
  const isSelected = (b: number, c: number, p: number) => {
    return selection?.brandIndex === b && selection?.collectionIndex === c && selection?.productIndex === p;
  };

  return (
    <div className="h-full flex flex-col bg-cinema-800 border-r border-cinema-600 text-sm select-none">
      {/* Header */}
      <div className="p-4 border-b border-cinema-600 bg-cinema-700">
        <h2 className="text-cinema-500 font-semibold tracking-wider text-xs uppercase mb-3">The Vault</h2>
        
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-2 top-2 h-4 w-4 text-cinema-400" />
          <input 
            type="text" 
            placeholder="Search assets..." 
            className="w-full bg-cinema-900 border border-cinema-600 rounded pl-8 pr-2 py-1.5 text-cinema-300 focus:border-cinema-300 placeholder-cinema-600"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* File Tree */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {data.brands.map((brand, bIndex) => (
          <div key={`brand-${bIndex}`} className="mb-2">
            <div className="flex items-center px-2 py-1 text-cinema-400 hover:text-cinema-200 cursor-pointer font-bold">
              <FolderOpen className="w-4 h-4 mr-2 text-cinema-500" />
              <span>{brand.brand_name}</span>
            </div>

            <div className="pl-4 border-l border-cinema-600 ml-3 mt-1 space-y-1">
              {brand.collections.map((collection, cIndex) => (
                <div key={`col-${cIndex}`}>
                  <div className="flex items-center px-2 py-1 text-cinema-400 hover:text-cinema-200 cursor-pointer">
                    <Folder className="w-3 h-3 mr-2" />
                    <span className="truncate">{collection.name}</span>
                  </div>

                  <div className="pl-4 space-y-0.5 mt-0.5">
                    {collection.products
                      .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
                      .map((product, pIndex) => (
                      <div 
                        key={`prod-${pIndex}`}
                        onClick={() => onSelect({ brandIndex: bIndex, collectionIndex: cIndex, productIndex: pIndex })}
                        className={`
                          group flex items-center justify-between px-2 py-1.5 rounded cursor-pointer transition-colors
                          ${isSelected(bIndex, cIndex, pIndex) 
                            ? 'bg-cinema-300/10 text-cinema-300 border border-cinema-300/20' 
                            : 'text-cinema-400 hover:bg-cinema-600/50 hover:text-cinema-100'
                          }
                        `}
                      >
                        <div className="flex items-center overflow-hidden">
                          <Wine className="w-3 h-3 mr-2 flex-shrink-0" />
                          <span className="truncate">{product.name}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
        
        {data.brands.length === 0 && (
            <div className="p-4 text-cinema-400 text-center italic">No data loaded. Import a JSON file.</div>
        )}
      </div>

      {/* Footer / IO Actions */}
      <div className="p-3 bg-cinema-900 border-t border-cinema-600">
        <div className="grid grid-cols-2 gap-2">
          <label className="flex items-center justify-center gap-2 bg-cinema-700 hover:bg-cinema-600 text-cinema-300 px-3 py-2 rounded text-xs font-medium cursor-pointer transition-colors">
            <Plus className="w-3 h-3" />
            Import
            <input type="file" accept=".json" onChange={onImport} className="hidden" />
          </label>
          <button 
            onClick={onExport}
            className="flex items-center justify-center gap-2 bg-cinema-700 hover:bg-cinema-600 text-cinema-300 px-3 py-2 rounded text-xs font-medium cursor-pointer transition-colors"
          >
            <FileJson className="w-3 h-3" />
            Export
          </button>
        </div>
      </div>
    </div>
  );
};
