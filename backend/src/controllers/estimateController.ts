import { Request, Response, NextFunction } from 'express';
import { GeminiService } from '../services/geminiService';
import { CarbonEstimateService } from '../services/carbonEstimateService';
import { validateEstimateRequest } from '../utils/validation';
import { EstimateRequest } from '../types';

export class EstimateController {
  private geminiService: GeminiService;
  private carbonService: CarbonEstimateService;

  constructor() {
    this.geminiService = new GeminiService();
    this.carbonService = new CarbonEstimateService();
  }

  estimateFromDish = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { error, value } = validateEstimateRequest(req.body);
      
      if (error) {
        res.status(400).json({ error: error.details[0].message });
        return;
      }

      const { dish }: EstimateRequest = value;

      // Get ingredients and carbon estimates from OpenAI
      const geminiResponse = await this.geminiService.extractIngredientsFromDish(dish);
      
      // Transform and validate the response
      const estimate = this.carbonService.transformOpenAIResponse(geminiResponse);
      const sanitizedEstimate = this.carbonService.validateAndSanitizeResponse(estimate);

      res.json(sanitizedEstimate);
    } catch (error) {
      next(error);
    }
  };

  estimateFromImage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'No image file provided' });
        return;
      }

      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
      if (!allowedTypes.includes(req.file.mimetype)) {
        res.status(400).json({ error: 'Only JPEG and PNG images are supported' });
        return;
      }

      // Validate file size (max 5MB)
      if (req.file.size > 5 * 1024 * 1024) {
        res.status(400).json({ error: 'Image file too large. Maximum size is 5MB' });
        return;
      }

      // Analyze image with OpenAI Vision
      const openaiResponse = await this.geminiService.extractIngredientsFromImage(req.file.buffer);
      
      // Transform and validate the response
      const estimate = this.carbonService.transformOpenAIResponse(openaiResponse);
      const sanitizedEstimate = this.carbonService.validateAndSanitizeResponse(estimate);

      res.json(sanitizedEstimate);
    } catch (error) {
      next(error);
    }
  };
}