export type DataSource = 'openfoodfacts' | 'ocr_auto' | 'manual' | 'estimate';

export interface NutritionalTable {
  id: string;
  batchId: string;
  source: DataSource;
  servingSizeG: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  sodiumMg?: number;
  fiberG?: number;
}

export interface Product {
  id: string;
  ean?: string;
  name: string;
  brand?: string;
  category?: string;
  nutritionalTable?: NutritionalTable;
  confidenceBadge?: boolean;
}

export interface ProductBatch {
  id: string;
  productId: string;
  source: DataSource;
  rawData: Record<string, unknown>;
  createdAt: string;
}
