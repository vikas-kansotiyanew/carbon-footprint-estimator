import { EstimateResponse, Ingredient, OpenAIIngredientResponse } from '../types';

export class CarbonEstimateService {
  transformOpenAIResponse(openaiResponse: OpenAIIngredientResponse): EstimateResponse {
    const ingredients: Ingredient[] = openaiResponse.ingredients.map(ingredient => ({
      name: ingredient.name,
      carbon_kg: Number(ingredient.total_carbon_kg.toFixed(2))
    }));

    return {
      dish: openaiResponse.dish,
      estimated_carbon_kg: Number(openaiResponse.total_carbon_kg.toFixed(2)),
      ingredients
    };
  }

  validateAndSanitizeResponse(response: EstimateResponse): EstimateResponse {
    // Ensure all carbon values are reasonable (not negative, not impossibly high)
    const maxReasonableCarbon = 50; // kg CO2 for a single dish
    
    const sanitizedIngredients = response.ingredients.map(ingredient => ({
      ...ingredient,
      carbon_kg: Math.min(Math.max(ingredient.carbon_kg, 0), maxReasonableCarbon)
    }));

    const totalCarbon = sanitizedIngredients.reduce((sum, ing) => sum + ing.carbon_kg, 0);

    return {
      dish: response.dish,
      estimated_carbon_kg: Number(Math.min(totalCarbon, maxReasonableCarbon).toFixed(2)),
      ingredients: sanitizedIngredients
    };
  }
}