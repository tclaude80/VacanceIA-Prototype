import apiClient from './api';
import type {
  ItineraryRequest,
  ItineraryResponse,
  ItineraryTemplatesResponse,
  AIConfig,
} from '../types/api.types';

/**
 * Generate a travel itinerary using AI
 */
export const generateItinerary = async (request: ItineraryRequest): Promise<ItineraryResponse> => {
  const response = await apiClient.post<ItineraryResponse>('/itinerary/generate', request);
  return response.data;
};

/**
 * Get itinerary templates
 */
export const getItineraryTemplates = async (): Promise<ItineraryTemplatesResponse> => {
  const response = await apiClient.get<ItineraryTemplatesResponse>('/itinerary/templates');
  return response.data;
};

/**
 * Get itinerary AI configuration
 */
export const getItineraryConfig = async (): Promise<AIConfig> => {
  const response = await apiClient.get<AIConfig>('/itinerary/config');
  return response.data;
};
