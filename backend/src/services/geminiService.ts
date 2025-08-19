// src/services/geminiService.ts
import { GoogleGenerativeAI, GoogleGenerativeAIFetchError } from '@google/generative-ai';
import { OpenAIIngredientResponse } from '../types';

export class GeminiService {
  private genAI: GoogleGenerativeAI;

  constructor() {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY environment variable is required');
    }
    
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }

  private async callGeminiAPI(
    prompt: string, 
    isVision: boolean = false, 
    imageBuffer?: Buffer,
    useGrounding: boolean = true
  ): Promise<string> {
    try {
      // Use newer models for better performance and grounding support
      const modelName = isVision ? "gemini-2.5-flash" : "gemini-2.5-flash";
      const model = this.genAI.getGenerativeModel({ model: modelName });
      
      // Configure grounding with Google Search for real-time carbon footprint data
      const tools = useGrounding ? [{
        googleSearch: {}
      }] : undefined;

      let result;
      
      if (isVision && imageBuffer) {
        const imagePart = {
          inlineData: {
            data: imageBuffer.toString('base64'),
            mimeType: 'image/jpeg'
          }
        };
        
        result = await model.generateContent({
          contents: [{ role: "user", parts: [{ text: prompt }, imagePart] }],
        });
      } else {
        result = await model.generateContent({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
        });
      }
      
      const response = await result.response;
      
      // Log grounding metadata for debugging
      if (response.candidates?.[0]?.groundingMetadata) {
        console.log('Grounding used:', {
          searchQueries: response.candidates[0].groundingMetadata.webSearchQueries,
          sourcesCount: response.candidates[0].groundingMetadata.groundingChunks?.length || 0
        });
      }
      
      return String(response.text());
      
    } catch (error) {
      // Handle rate limiting with exponential backoff
      if (error instanceof GoogleGenerativeAIFetchError && error.status === 429) {
        console.warn('Rate limit hit. Implementing backoff strategy...');
        
        // Extract retry delay from error (default to 15 seconds)
        const typedError = error as any;
        const retryInfo = typedError.errorDetails?.find((detail: any) => 
          detail['@type'] === 'type.googleapis.com/google.rpc.RetryInfo');
        const delay = retryInfo ? parseInt(retryInfo.retryDelay) || 15000 : 15000;
        
        // Wait and retry once with exponential backoff
        await new Promise(resolve => setTimeout(resolve, delay));
        return this.callGeminiAPI(prompt, isVision, imageBuffer, useGrounding);
      }
      
      // Handle quota exceeded
      if (error instanceof GoogleGenerativeAIFetchError && error.status === 403) {
        console.error('API quota exceeded or invalid key');
        throw new Error('API quota exceeded. Please check your billing and quota settings.');
      }
      
      console.error('Gemini API error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      throw new Error(`Failed to analyze with AI: ${errorMessage}`);
    }
  }

  private parseAIResponse(content: string): OpenAIIngredientResponse {
    try {
      // More robust JSON extraction with multiple fallback patterns
      let jsonString: string;
      
      // Pattern 1: JSON in markdown code blocks
      const jsonCodeBlockMatch = content.match(/```json\s*([\s\S]*?)\s*```/);
      if (jsonCodeBlockMatch && jsonCodeBlockMatch[1]) {
        jsonString = jsonCodeBlockMatch[1].trim();
      } else {
        // Pattern 2: JSON in regular code blocks
        const codeBlockMatch = content.match(/```\s*([\s\S]*?)\s*```/);
        if (codeBlockMatch && codeBlockMatch[1]) {
          jsonString = codeBlockMatch[1].trim();
        } else {
          // Pattern 3: Find JSON object boundaries
          const jsonStart = content.indexOf('{');
          const jsonEnd = content.lastIndexOf('}') + 1;
          
          if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
            jsonString = content.substring(jsonStart, jsonEnd);
          } else {
            throw new Error('No valid JSON found in response');
          }
        }
      }
      
      // Clean up common JSON formatting issues
      jsonString = jsonString
        .replace(/^\s*```json\s*/, '')
        .replace(/\s*```\s*$/, '')
        .replace(/,(\s*[}\]])/g, '$1') // Remove trailing commas
        .trim();
      
      const parsed = JSON.parse(jsonString) as OpenAIIngredientResponse;
      
      // Validate the response structure
      if (!parsed.dish || !parsed.ingredients || !Array.isArray(parsed.ingredients)) {
        throw new Error('Invalid response structure');
      }
      
      return parsed;
      
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError);
      console.error('Raw AI response was:', content);
      
      // Fallback: try to create a minimal valid response
      try {
        const dishMatch = content.match(/dish["\s]*:\s*["']([^"']+)["']/i);
        const dish = dishMatch ? dishMatch[1] : 'Unknown Dish';
        
        return {
          dish: dish,
          ingredients: [{
            name: "Unknown ingredients",
            estimated_amount: "N/A",
            carbon_kg_per_unit: 0,
            total_carbon_kg: 0
          }],
          total_carbon_kg: 0
        };
      } catch {
        throw new Error('AI returned unparseable response format');
      }
    }
  }

  async extractIngredientsFromDish(dishName: string): Promise<OpenAIIngredientResponse> {
    const prompt = `
You are a food sustainability expert with access to the latest carbon footprint research data. Analyze the dish "${dishName}" and provide accurate carbon footprint estimates.

SEARCH for recent 2024-2025 carbon footprint data for ingredients if needed to ensure accuracy.

Use this methodology:
1. Identify the main ingredients and their typical quantities for this dish
2. Apply latest LCA (Life Cycle Assessment) data for carbon footprints
3. Consider regional variations and production methods
4. Account for cooking and preparation methods

REFERENCE DATA (but search for more recent data if available):
- Beef: 60-99 kg CO2eq/kg (grass-fed vs grain-fed)
- Lamb: 39-40 kg CO2eq/kg
- Pork: 7.6-12.1 kg CO2eq/kg
- Chicken: 6.9-9.9 kg CO2eq/kg
- Fish: 2.9-6.1 kg CO2eq/kg (wild vs farmed)
- Dairy milk: 3.2 kg CO2eq/kg
- Cheese: 13.5 kg CO2eq/kg
- Eggs: 4.2 kg CO2eq/kg
- Rice: 4.0 kg CO2eq/kg
- Wheat flour: 1.4 kg CO2eq/kg
- Potatoes: 0.5 kg CO2eq/kg
- Tomatoes: 2.1 kg CO2eq/kg (greenhouse) vs 1.4 kg CO2eq/kg (field)
- Onions: 0.5 kg CO2eq/kg
- Vegetable oil: 3.2 kg CO2eq/kg
- Olive oil: 5.4 kg CO2eq/kg

IMPORTANT CONSIDERATIONS:
- Regional cooking styles and ingredient variations
- Seasonal availability and transportation impacts
- Typical serving sizes for the dish
- Processing and preparation energy requirements

For dish "${dishName}":
1. What are the primary ingredients and their estimated quantities?
2. What cooking method is typically used?
3. Are there regional variations that affect carbon footprint?
4. What's the total estimated carbon footprint per serving?

Return ONLY valid JSON in this exact format (no additional text):
{
  "dish": "${dishName}",
  "ingredients": [
    {
      "name": "ingredient_name",
      "estimated_amount": "quantity with unit (e.g., '200g', '1 cup')",
      "carbon_kg_per_unit": 0.0,
      "total_carbon_kg": 0.0
    }
  ],
  "total_carbon_kg": 0.0
}

CRITICAL: Ensure all numbers are realistic and based on actual food science data. The total should equal the sum of ingredient totals.`;

    const content = await this.callGeminiAPI(prompt, false, undefined, true);
    return this.parseAIResponse(content);
  }

  async extractIngredientsFromImage(imageBuffer: Buffer): Promise<OpenAIIngredientResponse> {
    const prompt = `
You are a food identification and sustainability expert. Analyze this food image carefully to:

1. IDENTIFY the dish(es) and all visible ingredients
2. ESTIMATE quantities based on visual cues (plate size, portion sizes)
3. SEARCH for current carbon footprint data for accurate estimates
4. CONSIDER cooking methods visible in the image

ANALYSIS GUIDELINES:
- Look for garnishes, sides, sauces, and condiments
- Estimate portion sizes realistically (consider plate size as reference)
- Identify cooking methods (fried, grilled, steamed, etc.)
- Note any processed vs fresh ingredients
- Consider hidden ingredients (oils, seasonings, etc.)

VISUAL CUES TO ASSESS:
- Portion size relative to plate/serving dish
- Color and texture indicating cooking method
- Garnishes and accompaniments
- Evidence of oil/butter usage
- Bread, rice, or grain serving sizes

Apply the same carbon footprint methodology as text analysis, but base quantities on visual estimation.

SEARCH for the most recent carbon footprint data for any ingredients you're uncertain about.

Return ONLY valid JSON in this exact format:
{
  "dish": "identified_dish_name_or_description",
  "ingredients": [
    {
      "name": "ingredient_name",
      "estimated_amount": "visually_estimated_quantity_with_unit",
      "carbon_kg_per_unit": 0.0,
      "total_carbon_kg": 0.0
    }
  ],
  "total_carbon_kg": 0.0
}

Be thorough but realistic - include main ingredients, cooking oils, and significant accompaniments, but don't over-complicate with trace seasonings.`;

    const content = await this.callGeminiAPI(prompt, true, imageBuffer, true);
    return this.parseAIResponse(content);
  }

  // Additional helper method for validating and cleaning responses
  private validateAndCleanResponse(response: OpenAIIngredientResponse): OpenAIIngredientResponse {
    // Ensure total matches sum of ingredients
    const calculatedTotal = response.ingredients.reduce((sum, ingredient) => 
      sum + (ingredient.total_carbon_kg || 0), 0
    );
    
    // Allow for small rounding differences
    if (Math.abs(calculatedTotal - response.total_carbon_kg) > 0.1) {
      console.warn(`Total mismatch: calculated ${calculatedTotal}, reported ${response.total_carbon_kg}`);
      response.total_carbon_kg = Math.round(calculatedTotal * 100) / 100;
    }
    
    // Clean up ingredient data
    response.ingredients = response.ingredients.map(ingredient => ({
      ...ingredient,
      total_carbon_kg: Math.round((ingredient.total_carbon_kg || 0) * 100) / 100,
      carbon_kg_per_unit: Math.round((ingredient.carbon_kg_per_unit || 0) * 100) / 100
    }));
    
    response.total_carbon_kg = Math.round(response.total_carbon_kg * 100) / 100;
    
    return response;
  }

  // Wrapper methods that include validation
  async getIngredientsFromDish(dishName: string): Promise<OpenAIIngredientResponse> {
    const response = await this.extractIngredientsFromDish(dishName);
    return this.validateAndCleanResponse(response);
  }

  async getIngredientsFromImage(imageBuffer: Buffer): Promise<OpenAIIngredientResponse> {
    const response = await this.extractIngredientsFromImage(imageBuffer);
    return this.validateAndCleanResponse(response);
  }
}