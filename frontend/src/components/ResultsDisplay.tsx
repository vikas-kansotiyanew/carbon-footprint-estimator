import React from 'react';
import { Leaf, TrendingUp } from 'lucide-react';
import { EstimateResponse } from '../types';

interface ResultsDisplayProps {
  result: EstimateResponse;
}

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ result }) => {
  const getCarbonImpactColor = (carbonKg: number) => {
    if (carbonKg < 1) return 'text-green-400';
    if (carbonKg < 3) return 'text-yellow-400';
    if (carbonKg < 5) return 'text-orange-400';
    return 'text-red-400';
  };

  const getCarbonImpactLevel = (carbonKg: number) => {
    if (carbonKg < 1) return 'Low Impact';
    if (carbonKg < 3) return 'Moderate Impact';
    if (carbonKg < 5) return 'High Impact';
    return 'Very High Impact';
  };

  const maxIngredientCarbon = Math.max(...result.ingredients.map(ing => ing.carbon_kg));

  return (
    <div className="bg-gray-800/50 rounded-xl p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h3 className="text-2xl font-bold text-white">{result.dish}</h3>
        <div className="flex items-center justify-center gap-2">
          <Leaf className={getCarbonImpactColor(result.estimated_carbon_kg)} size={20} />
          <span className={`text-lg font-semibold ${getCarbonImpactColor(result.estimated_carbon_kg)}`}>
            {getCarbonImpactLevel(result.estimated_carbon_kg)}
          </span>
        </div>
      </div>

      {/* Total Carbon Score */}
      <div className="text-center bg-gray-700/50 rounded-lg p-6">
        <div className="space-y-2">
          <p className="text-gray-300 text-sm uppercase tracking-wide">Total Carbon Footprint</p>
          <div className="flex items-baseline justify-center gap-1">
            <span className={`text-4xl font-bold ${getCarbonImpactColor(result.estimated_carbon_kg)}`}>
              {result.estimated_carbon_kg}
            </span>
            <span className="text-gray-400 text-lg">kg CO₂</span>
          </div>
          <p className="text-gray-400 text-xs">
            Equivalent to driving ~{(result.estimated_carbon_kg * 2.31).toFixed(1)} miles in an average car
          </p>
        </div>
      </div>

      {/* Ingredients Breakdown */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <TrendingUp size={18} className="text-green-400" />
          <h4 className="text-lg font-semibold text-white">Ingredient Breakdown</h4>
        </div>

        <div className="space-y-3">
          {result.ingredients
            .sort((a, b) => b.carbon_kg - a.carbon_kg)
            .map((ingredient, index) => {
              const percentage = maxIngredientCarbon > 0 
                ? (ingredient.carbon_kg / maxIngredientCarbon) * 100 
                : 0;
              
              return (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-white font-medium">{ingredient.name}</span>
                    <div className="flex items-center gap-2">
                      <span className={`font-semibold ${getCarbonImpactColor(ingredient.carbon_kg)}`}>
                        {ingredient.carbon_kg} kg CO₂
                      </span>
                    </div>
                  </div>
                  
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-500 ${
                        ingredient.carbon_kg < 1 
                          ? 'bg-green-400'
                          : ingredient.carbon_kg < 3
                          ? 'bg-yellow-400'
                          : ingredient.carbon_kg < 5
                          ? 'bg-orange-400'
                          : 'bg-red-400'
                      }`}
                      style={{ width: `${Math.max(percentage, 5)}%` }}
                    />
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Environmental Context */}
      <div className="bg-blue-900/20 border border-blue-600/30 rounded-lg p-4">
        <h5 className="text-blue-200 font-medium mb-2">💡 Environmental Context</h5>
        <div className="text-blue-100 text-sm space-y-1">
          <p>• This estimate is based on typical ingredient carbon footprints</p>
          <p>• Actual impact varies by source, transportation, and preparation methods</p>
          <p>• Consider choosing dishes with more plant-based ingredients to reduce impact</p>
        </div>
      </div>

      {/* Share/Action Buttons */}
      <div className="flex gap-3 pt-4">
        <button className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors text-sm font-medium">
          Find Lower Impact Alternatives
        </button>
        <button className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors text-sm font-medium">
          Share Results
        </button>
      </div>
    </div>
  );
};

export default ResultsDisplay;