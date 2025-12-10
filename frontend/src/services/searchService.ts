import apiClient from './api';
import type {
  SearchRequest,
  SearchResponse,
  PopularDestinationsResponse,
  AIConfig,
} from '../types/api.types';

/**
 * Search for travel options using AI
 */
export const searchTravel = async (request: SearchRequest): Promise<SearchResponse> => {
  const response = await apiClient.post<SearchResponse>('/search/travel', request);
  return response.data;
};

/**
 * Get popular destinations
 */
export const getPopularDestinations = async (): Promise<PopularDestinationsResponse> => {
  const response = await apiClient.get<PopularDestinationsResponse>('/search/destinations/popular');
  return response.data;
};

/**
 * Get search AI configuration
 */
export const getSearchConfig = async (): Promise<AIConfig> => {
  const response = await apiClient.get<AIConfig>('/search/config');
  return response.data;
};
