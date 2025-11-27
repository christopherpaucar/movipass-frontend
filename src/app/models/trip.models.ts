/**
 * Trip-related models and interfaces
 * A Trip is a specific instance of a Frequency on a given date with an assigned Bus
 */

export type TripStatus = 'scheduled' | 'in_progress' | 'completed' | 'cancelled';

export interface Trip {
  id: string;
  frequency_id: string;
  bus_id: string;
  date: Date;
  departure_time: string; // HH:mm format
  arrival_time: string; // HH:mm format
  available_seats: number;
  total_seats: number;
  price: number;
  status: TripStatus;
  created_at: Date;
  updated_at: Date;
}

export interface TripWithDetails extends Trip {
  frequency: {
    origin: string;
    destination: string;
    intermediate_stops: Array<{ city: string; order: number }>;
  };
  bus: {
    bus_number: string;
    license_plate: string;
    bus_manufacturer: string;
    model: string;
    picture?: string;
    seat_configuration: any;
  };
  cooperative: {
    id: string;
    name: string;
    logo?: string;
  };
}

export interface TripSearchFilters {
  origin?: string;
  destination?: string;
  date?: Date;
  cooperative_id?: string;
  seat_type?: string;
  bus_manufacturer?: string;
  trip_type?: 'direct' | 'with_stops';
  min_price?: number;
  max_price?: number;
}

export interface TripSearchResult {
  trips: TripWithDetails[];
  total: number;
  page?: number;
  limit?: number;
}

