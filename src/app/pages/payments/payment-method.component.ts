import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { PaymentService, PaymentRequest } from '../../core/payment.service';

export type PaymentMethod = 'paypal' | 'bank_transfer';

@Component({
  selector: 'app-payment-method',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatRadioModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  templateUrl: './payment-method.component.html',
  styleUrls: ['./payment-method.component.scss']
})
export class PaymentMethodComponent implements OnInit {
  @Input() totalAmount: number = 0;
  @Input() ticketIds: number[] = [];
  @Input() cooperativeId: string = '';
  @Output() paymentSuccess = new EventEmitter<any>();
  @Output() onCancel = new EventEmitter<void>();

  paymentForm: FormGroup;
  selectedMethod: PaymentMethod | null = null;
  voucherFile: File | null = null;
  voucherPreview: string | null = null;
  processing = false;

  constructor(
    private fb: FormBuilder,
    private paymentService: PaymentService,
    private snackBar: MatSnackBar
  ) {
    this.paymentForm = this.fb.group({
      payment_method: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.paymentForm.get('payment_method')?.valueChanges.subscribe(value => {
      this.selectedMethod = value;
    });
  }

  selectMethod(method: PaymentMethod): void {
    this.paymentForm.patchValue({ payment_method: method });
  }

  getFormattedAmount(): string {
    return (this.totalAmount || 0).toFixed(2);
  }


  onVoucherSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.voucherFile = input.files[0];
      
      if (this.voucherFile.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e: any) => {
          this.voucherPreview = e.target.result;
        };
        reader.readAsDataURL(this.voucherFile);
      } else {
        this.voucherPreview = 'file';
      }
    }
  }

  removeVoucher(): void {
    this.voucherFile = null;
    this.voucherPreview = null;
  }

  onSubmit(): void {
    if (this.paymentForm.invalid) {
      this.snackBar.open('Por favor, seleccione un método de pago', 'Cerrar', { duration: 3000 });
      return;
    }

    if (this.selectedMethod === 'bank_transfer' && !this.voucherFile) {
      this.snackBar.open('Por favor, suba el comprobante de transferencia', 'Cerrar', { duration: 3000 });
      return;
    }

    this.processing = true;

    if (this.selectedMethod === 'paypal') {
      this.processPayPalPayment();
    } else if (this.selectedMethod === 'bank_transfer') {
      this.processBankTransfer();
    }
  }

  private processPayPalPayment(): void {
    this.paymentService.createPayPalOrder(this.totalAmount, this.ticketIds).subscribe({
      next: (order) => {
        // Redirect to PayPal approval URL
        const approvalLink = order.links.find(link => link.rel === 'approve');
        if (approvalLink) {
          window.location.href = approvalLink.href;
        } else {
          this.snackBar.open('Error al crear la orden de PayPal', 'Cerrar', { duration: 3000 });
          this.processing = false;
        }
      },
      error: (err) => {
        console.error('PayPal error:', err);
        this.snackBar.open('Error al procesar el pago con PayPal', 'Cerrar', { duration: 3000 });
        this.processing = false;
      }
    });
  }

  private processBankTransfer(): void {
    if (!this.voucherFile) return;

    const paymentData: PaymentRequest = {
      amount: this.totalAmount,
      payment_method: 'bank_transfer',
      ticket_ids: this.ticketIds,
      cooperative_id: this.cooperativeId,
      voucher: this.voucherFile
    };

    this.paymentService.processBankTransfer(paymentData).subscribe({
      next: (response) => {
        this.snackBar.open('Pago registrado. Esperando validación del oficinista.', 'Cerrar', { duration: 5000 });
        this.paymentSuccess.emit(response);
      },
      error: (err) => {
        console.error('Bank transfer error:', err);
        this.snackBar.open('Error al procesar la transferencia bancaria', 'Cerrar', { duration: 3000 });
        this.processing = false;
      }
    });
  }
}

