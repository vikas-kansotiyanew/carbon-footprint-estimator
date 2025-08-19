import React, { useState } from 'react';
import { Search, Loader2 } from 'lucide-react';
import { apiService } from '../services/api';
import ResultsDisplay from './ResultsDisplay';
import { EstimateResponse } from '../types';

const SearchTab: React.FC = () => {
  const [dish, setDish] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<EstimateResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!dish.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await apiService.estimateFromDish(dish.trim());
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setDish('');
    setResult(null);
    setError(null);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold mb-2">
          Enter any dish to learn about it's environmental impact. 🌍
        </h2>
      </div>

      <div className="space-y-4">
        <div className="relative">
          <input
            type="text"
            value={dish}
            onChange={(e) => setDish(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSubmit(e)}
            placeholder="Tacos, Chicken Salad, Pepperoni Pizza..."
            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            disabled={loading}
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={!dish.trim() || loading}
          className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
        >
          {loading ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Search size={16} />
          )}
          {loading ? 'Analyzing...' : 'Estimate'}
        </button>

        {(result || error) && (
          <button
            onClick={handleReset}
            className="ml-4 px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white font-medium rounded-lg transition-colors"
          >
            Reset
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-900/20 border border-red-600/30 rounded-lg p-4">
          <p className="text-red-200">{error}</p>
        </div>
      )}

      {result && <ResultsDisplay result={result} />}
    </div>
  );
};

export default SearchTab;