/**
 * Ticket-related models and interfaces
 */

export type DiscountType = 'minor' | 'disabled' | 'senior' | 'none';

export type PaymentStatus = 'pending' | 'approved' | 'rejected' | 'completed';

export interface Ticket {
  id: string;
  trip_id: string;
  passenger_name: string;
  passenger_dni: string;
  passenger_phone?: string;
  passenger_email?: string;
  seat_number: string;
  seat_type?: string;
  price: number;
  discount_type?: DiscountType;
  discount_amount?: number;
  final_price: number;
  payment_method: 'bank_transfer' | 'paypal';
  payment_status: PaymentStatus;
  receipt_url?: string;
  qr_code: string;
  barcode?: string;
  ticket_number: string;
  origin: string;
  destination: string;
  departure_date: Date;
  departure_time: string;
  arrival_time?: string;
  created_at: Date;
  updated_at: Date;
}

export interface TicketCreateDto {
  trip_id: string;
  passenger_name: string;
  passenger_dni: string;
  passenger_phone?: string;
  passenger_email?: string;
  seat_number: string;
  seat_type?: string;
  discount_type?: DiscountType;
  payment_method: 'bank_transfer' | 'paypal';
  receipt_file?: File;
}

export interface TicketWithDetails extends Ticket {
  trip: {
    frequency_id: string;
    bus_id: string;
    date: Date;
  };
  bus: {
    bus_number: string;
    license_plate: string;
    bus_manufacturer: string;
    model: string;
  };
  cooperative: {
    id: string;
    name: string;
    logo?: string;
  };
}

