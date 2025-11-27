/**
 * Bus-related models and interfaces
 */

export type BusStatus = 'active' | 'maintenance' | 'inactive';

export interface SeatConfiguration {
  total_seats: number;
  rows: number;
  seats_per_row: number;
  seat_types: SeatType[];
  layout: SeatLayout;
}

export interface SeatType {
  id: string;
  name: string; // 'Normal', 'VIP', 'Semi-cama', 'Cama'
  price_multiplier: number; // e.g., 1.0 for normal, 1.5 for VIP
  color?: string;
}

export interface SeatLayout {
  [row: number]: {
    [seat: number]: {
      type: string;
      available: boolean;
    };
  };
}

export interface BusStructure {
  id: number;
  name: string;
  layout: string; // JSON string or structured data
  cooperative_id?: string;
}

export interface Bus {
  id: string;
  cooperative_id: string;
  bus_number: string;
  license_plate: string;
  chassis_vin: string;
  bus_manufacturer: string;
  model: string;
  year: number;
  capacity: number;
  picture?: string;
  bus_structure_id: number;
  seat_configuration: SeatConfiguration;
  status: BusStatus;
  created_at: Date;
  updated_at: Date;
}

export interface BusCreateDto {
  cooperative_id: string;
  bus_number: string;
  license_plate: string;
  chassis_vin: string;
  bus_manufacturer: string;
  model: string;
  year: number;
  capacity: number;
  picture?: File;
  bus_structure_id: number;
  seat_configuration: SeatConfiguration;
}

export interface BusUpdateDto {
  bus_number?: string;
  license_plate?: string;
  chassis_vin?: string;
  bus_manufacturer?: string;
  model?: string;
  year?: number;
  capacity?: number;
  picture?: File | string;
  bus_structure_id?: number;
  seat_configuration?: SeatConfiguration;
  status?: BusStatus;
}

