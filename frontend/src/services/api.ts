import { EstimateRequest, EstimateResponse } from '../types';

// Use environment variable with fallback
// Type assertion approach
const API_BASE_URL = 'https://carbon-footprint-estimator-backend-3.onrender.com';
class ApiService {
  private async makeRequest<T>(
    endpoint: string, 
    options: RequestInit
  ): Promise<T> {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      // Handle non-JSON responses
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Server returned non-JSON response');
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `Request failed with status ${response.status}`);
      }

      return data;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Network error occurred');
    }
  }

  async estimateFromDish(dish: string): Promise<EstimateResponse> {
    const request: EstimateRequest = { dish };
    
    return this.makeRequest<EstimateResponse>('/estimate', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async estimateFromImage(imageFile: File): Promise<EstimateResponse> {
    const formData = new FormData();
    formData.append('image', imageFile);

    try {
      const response = await fetch(`${API_BASE_URL}/estimate/image`, {
        method: 'POST',
        body: formData,
      });

      // Handle non-JSON responses for image endpoint
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        throw new Error(`Server error: ${text}`);
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `Image analysis failed with status ${response.status}`);
      }

      return data;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Network error occurred');
    }
  }

  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    return this.makeRequest<{ status: string; timestamp: string }>('/health', {
      method: 'GET',
    });
  }
}

export const apiService = new ApiService();