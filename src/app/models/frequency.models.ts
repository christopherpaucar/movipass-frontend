/**
 * Frequency-related models and interfaces
 */

export type FrequencyStatus = 'active' | 'inactive';

export interface IntermediateStop {
  id: string;
  city: string;
  order: number; // Order in the route (1, 2, 3, ...)
  estimated_arrival?: string; // HH:mm format
  estimated_departure?: string; // HH:mm format
}

export interface Frequency {
  id: string;
  cooperative_id: string;
  origin: string;
  destination: string;
  time: string; // HH:mm format (departure time)
  intermediate_stops: IntermediateStop[];
  status: FrequencyStatus;
  created_at: Date;
  updated_at: Date;
}

export interface FrequencyCreateDto {
  cooperative_id: string;
  origin: string;
  destination: string;
  time: string;
  intermediate_stops?: IntermediateStop[];
  status?: FrequencyStatus;
}

export interface FrequencyUpdateDto {
  origin?: string;
  destination?: string;
  time?: string;
  intermediate_stops?: IntermediateStop[];
  status?: FrequencyStatus;
}

