// ==================== Search Types ====================

export interface SearchRequest {
  destination: string;
  start_date: string; // ISO date string YYYY-MM-DD
  end_date: string;
  budget: number;
  travelers: number;
  preferences?: string[];
}

export interface FlightOption {
  airline: string;
  departure_time: string;
  arrival_time: string;
  duration: string;
  price: number;
  stops: number;
}

export interface HotelOption {
  name: string;
  rating: number;
  price_per_night: number;
  location: string;
  amenities: string[];
}

export interface BudgetBreakdown {
  flights: number;
  accommodation: number;
  activities: number;
  food: number;
  transport: number;
  total: number;
}

export interface SearchResponse {
  destination: string;
  dates: {
    start_date: string;
    end_date: string;
  };
  travelers: number;
  budget: number;
  flights: FlightOption[];
  hotels: HotelOption[];
  activities: string[];
  budget_breakdown: BudgetBreakdown | null;
  recommendations: string;
  safety_tips: string | null;
  sustainability_tips: string | null;
  ai_provider: string;
  ai_model: string;
}

export interface PopularDestination {
  name: string;
  category: string;
  image?: string;
}

export interface PopularDestinationsResponse {
  destinations: PopularDestination[];
}

// ==================== Itinerary Types ====================

export interface ItineraryRequest {
  destination: string;
  duration: number;
  interests?: string[];
  pace?: 'relaxed' | 'moderate' | 'packed';
  special_requirements?: string[];
}

export interface DayPlan {
  day: number;
  theme?: string;
  morning: string;
  lunch: string;
  afternoon: string;
  evening: string;
  dinner: string;
  accommodation: string;
  estimated_cost: number;
  tips: string;
}

export interface ItineraryResponse {
  destination: string;
  duration: number;
  interests: string[];
  pace: string;
  daily_plans: DayPlan[];
  total_estimated_cost: number;
  overview: string;
  packing_suggestions: string[] | null;
  cultural_notes: string | null;
  emergency_contacts: string | null;
  ai_provider: string;
  ai_model: string;
}

export interface ItineraryTemplate {
  id: number;
  destination: string;
  duration: number;
  theme: string;
  highlights?: string[];
}

export interface ItineraryTemplatesResponse {
  templates: ItineraryTemplate[];
}

// ==================== Auth Types ====================

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  full_name: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface UserResponse {
  id: number;
  email: string;
  full_name: string;
  is_active: boolean;
}

// ==================== Config Types ====================

export interface AIConfig {
  ai_provider: string;
  available_providers: string[];
  model: string;
}
