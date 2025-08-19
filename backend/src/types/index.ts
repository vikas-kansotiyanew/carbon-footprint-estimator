export interface EstimateRequest {
  dish: string;
}

export interface Ingredient {
  name: string;
  carbon_kg: number;
}

export interface EstimateResponse {
  dish: string;
  estimated_carbon_kg: number;
  ingredients: Ingredient[];
}

export interface OpenAIIngredientResponse {
  dish: string;
  ingredients: Array<{
    name: string;
    estimated_amount: string;
    carbon_kg_per_unit: number;
    total_carbon_kg: number;
  }>;
  total_carbon_kg: number;
}