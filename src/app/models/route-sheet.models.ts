/**
 * Route Sheet-related models and interfaces
 */

export type RouteSheetGenerationMode = 'manual' | 'automatic';

export interface RouteSheetAssignment {
  id: string;
  frequency_id: string;
  bus_id: string;
  date: Date;
  status: 'assigned' | 'completed' | 'cancelled';
  created_at: Date;
}

export interface RouteSheet {
  id: string;
  cooperative_id: string;
  date: Date;
  mode: RouteSheetGenerationMode;
  assignments: RouteSheetAssignment[];
  created_at: Date;
  updated_at: Date;
}

export interface RouteSheetCreateDto {
  cooperative_id: string;
  date: Date;
  mode: RouteSheetGenerationMode;
  assignments?: RouteSheetAssignment[];
}

export interface RouteSheetPreview {
  date: Date;
  frequencies: Array<{
    frequency_id: string;
    origin: string;
    destination: string;
    time: string;
    assigned_bus_id?: string;
    assigned_bus_number?: string;
    status: 'assigned' | 'unassigned';
  }>;
  unassigned_buses: Array<{
    bus_id: string;
    bus_number: string;
    status: 'available' | 'maintenance';
  }>;
}

