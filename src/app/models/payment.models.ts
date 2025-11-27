/**
 * Payment-related models and interfaces
 */

export type PaymentMethod = 'bank_transfer' | 'paypal';

export interface BankAccount {
  bank_name: string;
  account_number: string;
  account_type: string;
  account_holder: string;
  routing_number?: string;
}

export interface Payment {
  id: string;
  ticket_id: string;
  amount: number;
  method: PaymentMethod;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  receipt_url?: string;
  transaction_id?: string; // PayPal transaction ID
  bank_account?: BankAccount;
  created_at: Date;
  updated_at: Date;
}

export interface PaymentCreateDto {
  ticket_id: string;
  method: PaymentMethod;
  receipt_file?: File; // For bank transfer
  transaction_id?: string; // For PayPal
}

export interface PaymentValidationDto {
  payment_id: string;
  status: 'approved' | 'rejected';
  notes?: string;
}

