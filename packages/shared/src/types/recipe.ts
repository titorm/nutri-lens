export interface RecipeItem {
  id: string;
  recipeId: string;
  productId: string;
  quantityG: number;
  isZeroKcal: boolean;
}

export interface Recipe {
  id: string;
  userId: string;
  name: string;
  items: RecipeItem[];
  createdAt: string;
}
