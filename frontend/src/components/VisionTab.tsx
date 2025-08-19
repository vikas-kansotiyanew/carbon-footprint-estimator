import React, { useState } from 'react';
import { Upload, Loader2 } from 'lucide-react';
import { apiService } from '../services/api';
import ResultsDisplay from './ResultsDisplay';
import FileUpload from './FileUpload';
import { EstimateResponse } from '../types';

const VisionTab: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<EstimateResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = async (file: File) => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await apiService.estimateFromImage(file);
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold mb-2">
          OR simply upload an image of the dish 📸
        </h2>
      </div>

      <FileUpload onFileSelect={handleFileUpload} disabled={loading} />

      {loading && (
        <div className="flex items-center justify-center py-8">
          <Loader2 size={32} className="animate-spin text-green-500" />
          <span className="ml-3 text-gray-300">Analyzing image...</span>
        </div>
      )}

      {error && (
        <div className="bg-red-900/20 border border-red-600/30 rounded-lg p-4">
          <p className="text-red-200">{error}</p>
          <button
            onClick={handleReset}
            className="mt-2 px-4 py-2 bg-red-700 hover:bg-red-600 text-white text-sm rounded transition-colors"
          >
            Try Again
          </button>
        </div>
      )}

      {result && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Analysis Results</h3>
            <button
              onClick={handleReset}
              className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white text-sm rounded transition-colors"
            >
              Upload Another
            </button>
          </div>
          <ResultsDisplay result={result} />
        </div>
      )}
    </div>
  );
};

export default VisionTab;