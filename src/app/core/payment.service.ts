import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';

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
  /**
   * Create PayPal payment order - SOLO VISUAL
   */
  createPayPalOrder(amount: number, ticketIds: number[]): Observable<PayPalOrder> {
    // Simula respuesta de PayPal
    return of({
      id: `PAYPAL-${Date.now()}`,
      status: 'CREATED',
      links: [
        { href: 'https://sandbox.paypal.com/checkout', rel: 'approve', method: 'GET' }
      ]
    }).pipe(delay(800));
  }

  /**
   * Execute PayPal payment - SOLO VISUAL
   */
  executePayPalPayment(orderId: string): Observable<PaymentResponse> {
    return of({
      success: true,
      payment_id: `pay-${Date.now()}`,
      order_id: orderId,
      message: 'Pago procesado exitosamente'
    }).pipe(delay(1000));
  }

  /**
   * Process bank transfer - SOLO VISUAL
   */
  processBankTransfer(paymentData: PaymentRequest): Observable<PaymentResponse> {
    return of({
      success: true,
      payment_id: `pay-${Date.now()}`,
      message: 'Comprobante recibido, pendiente de validación'
    }).pipe(delay(1200));
  }

  /**
   * Get payment status - SOLO VISUAL
   */
  getPaymentStatus(paymentId: string): Observable<PaymentResponse> {
    return of({
      success: true,
      payment_id: paymentId,
      message: 'Pago confirmado'
    }).pipe(delay(500));
  }
}

