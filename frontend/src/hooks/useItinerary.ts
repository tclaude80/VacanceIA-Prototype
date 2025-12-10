import { useMutation, useQuery } from '@tanstack/react-query';
import { generateItinerary, getItineraryTemplates, getItineraryConfig } from '../services/itineraryService';
import type { ItineraryRequest, ItineraryResponse } from '../types/api.types';

/**
 * Hook for generating itinerary
 */
export const useGenerateItinerary = () => {
  return useMutation<ItineraryResponse, Error, ItineraryRequest>({
    mutationFn: generateItinerary,
    onError: (error) => {
      console.error('Itinerary generation error:', error);
    },
  });
};

/**
 * Hook for fetching itinerary templates
 */
export const useItineraryTemplates = () => {
  return useQuery({
    queryKey: ['itineraryTemplates'],
    queryFn: getItineraryTemplates,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};

/**
 * Hook for fetching itinerary AI config
 */
export const useItineraryConfig = () => {
  return useQuery({
    queryKey: ['itineraryConfig'],
    queryFn: getItineraryConfig,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};
