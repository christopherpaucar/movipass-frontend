import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';

export interface PaymentRequest {
  amount: number;
  payment_method: 'paypal' | 'bank_transfer';
  ticket_ids: number[];
  cooperative_id: string;
  voucher?: File; // For bank transfer
}

export interface PayPalOrder {
  id: string;
  status: string;
  links: Array<{ href: string; rel: string; method: string }>;
}

export interface PaymentResponse {
  success: boolean;
  payment_id?: string;
  order_id?: string;
  redirect_url?: string;
  message?: string;
}

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private api = inject(ApiService);

  /**
   * Create PayPal payment order
   */
  createPayPalOrder(amount: number, ticketIds: number[]): Observable<PayPalOrder> {
    return this.api.post<PayPalOrder>('/payments/paypal/create', {
      amount,
      ticket_ids: ticketIds
    });
  }

  /**
   * Execute PayPal payment after user approval
   */
  executePayPalPayment(orderId: string): Observable<PaymentResponse> {
    return this.api.post<PaymentResponse>(`/payments/paypal/execute?token=${orderId}`, {});
  }

  /**
   * Process bank transfer payment with voucher upload
   */
  processBankTransfer(paymentData: PaymentRequest): Observable<PaymentResponse> {
    const formData = new FormData();
    formData.append('amount', paymentData.amount.toString());
    formData.append('payment_method', paymentData.payment_method);
    formData.append('ticket_ids', JSON.stringify(paymentData.ticket_ids));
    formData.append('cooperative_id', paymentData.cooperative_id);
    
    if (paymentData.voucher) {
      formData.append('voucher', paymentData.voucher);
    }

    return this.api.post<PaymentResponse>('/payments/bank-transfer', formData);
  }

  /**
   * Get payment status
   */
  getPaymentStatus(paymentId: string): Observable<PaymentResponse> {
    return this.api.get<PaymentResponse>(`/payments/${paymentId}/status`);
  }
}

