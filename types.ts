export interface VisualPhysics {
  liquid: string;
  glassware: string;
  condensation?: string;
}

export interface Product {
  name: string;
  tier: 'Entry' | 'Premium' | 'Icon';
  visual_physics: VisualPhysics;
  sensory: string;
  narrative: string;
  lighting: 'Golden Hour' | 'Studio' | 'Flash' | 'Natural' | 'Cinematic';
}

export interface Collection {
  name: string;
  tier?: string;
  products: Product[];
}

export interface Brand {
  brand_name: string;
  collections: Collection[];
}

export interface WineDatabase {
  brands: Brand[];
}

// Navigation Pointer
export interface SelectionPath {
  brandIndex: number;
  collectionIndex: number;
  productIndex: number;
}

// Chat Types
export interface ChatMessage {
  role: 'user' | 'model' | 'system';
  content: string;
  groundingUrls?: string[];
}
