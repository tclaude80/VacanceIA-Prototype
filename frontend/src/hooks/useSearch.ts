import { useMutation, useQuery } from '@tanstack/react-query';
import { searchTravel, getPopularDestinations, getSearchConfig } from '../services/searchService';
import type { SearchRequest, SearchResponse } from '../types/api.types';

/**
 * Hook for searching travel options
 */
export const useSearchTravel = () => {
  return useMutation<SearchResponse, Error, SearchRequest>({
    mutationFn: searchTravel,
    onError: (error) => {
      console.error('Search error:', error);
    },
  });
};

/**
 * Hook for fetching popular destinations
 */
export const usePopularDestinations = () => {
  return useQuery({
    queryKey: ['popularDestinations'],
    queryFn: getPopularDestinations,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Hook for fetching search AI config
 */
export const useSearchConfig = () => {
  return useQuery({
    queryKey: ['searchConfig'],
    queryFn: getSearchConfig,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};
