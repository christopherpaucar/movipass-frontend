/**
 * Seat-related models and interfaces
 */

export type SeatStatus = 'available' | 'occupied' | 'reserved' | 'maintenance';

export interface Seat {
  row: number;
  number: number;
  type: string; // 'Normal', 'VIP', etc.
  status: SeatStatus;
  price?: number;
}

export interface SeatSelection {
  seat: Seat;
  passenger_name?: string;
  passenger_dni?: string;
  discount_type?: 'minor' | 'disabled' | 'senior' | 'none';
}

export interface SeatMap {
  bus_id: string;
  trip_id: string;
  seats: Seat[][]; // 2D array representing rows and seats
  total_seats: number;
  available_seats: number;
  occupied_seats: number;
  reserved_seats: number;
}

