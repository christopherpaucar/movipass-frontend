import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { MockDataService } from '../../../core/mock-data.service';
import { AuthService } from '../../../core/auth.service';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatStepperModule, MatStepper } from '@angular/material/stepper';
import { MatChipsModule } from '@angular/material/chips';
import { MatBadgeModule } from '@angular/material/badge';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { SeatLayoutComponent } from '../../../shared/seat-layout/seat-layout.component';
import { Router } from '@angular/router';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-ticket-sales',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatDatepickerModule, MatNativeDateModule,
    MatCheckboxModule, MatStepperModule, MatChipsModule, MatBadgeModule,
    MatDividerModule, MatProgressSpinnerModule, MatTooltipModule, SeatLayoutComponent, MatSnackBarModule
  ],
  templateUrl: './ticket-sales.component.html',
  styleUrls: ['./ticket-sales.component.scss']
})
export class TicketSalesComponent implements OnInit {
  @ViewChild('stepper') stepper!: MatStepper;
  
  searchForm: FormGroup;
  passengerForm: FormGroup;
  cities = ['Ambato', 'Quito', 'Guayaquil', 'Cuenca', 'Loja', 'Riobamba', 'Latacunga', 'Machala', 'Esmeraldas', 'Manta'];
  availableTrips: any[] = [];
  selectedTrip: any = null;
  selectedSeats: string[] = [];
  busSeats: any[] = [];
  totalAmount = 0;
  searching = false;
  searchPerformed = false;

  constructor(
    private fb: FormBuilder,
    private mock: MockDataService,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.searchForm = this.fb.group({
      origin: ['', Validators.required],
      destination: ['', Validators.required],
      date: [new Date(), Validators.required]
    });
    this.passengerForm = this.fb.group({
      passengers: this.fb.array([])
    });
  }

  get passengersArray() {
    return this.passengerForm.get('passengers') as FormArray;
  }

  ngOnInit() {
    // Verificar que solo Oficinista, Admin o SuperAdmin pueden acceder
    const currentUser = this.authService.getCurrentUser();
    if (currentUser && !['clerk', 'admin', 'superadmin'].includes(currentUser.role)) {
      this.snackBar.open('Solo oficinistas y administradores pueden vender boletos', 'Cerrar', { duration: 3000 });
      return;
    }
    this.generateBusSeats();
  }

  generateBusSeats() {
    this.busSeats = Array.from({ length: 44 }, (_, i) => ({
      id: `seat-${i + 1}`,
      number: `${i + 1}`,
      available: Math.random() > 0.3,
      type: i < 8 ? 'vip' : 'normal',
      selected: false,
      row: Math.floor(i / 4) + 1,
      column: (i % 4) + 1
    }));
  }

  getSeatLayout(): any[][] {
    // Convertir busSeats a formato 2D (filas de asientos)
    const rows: any[][] = [];
    const seatsPerRow = 4;
    const totalRows = Math.ceil(this.busSeats.length / seatsPerRow);
    
    for (let row = 0; row < totalRows; row++) {
      const rowSeats: any[] = [];
      for (let col = 0; col < seatsPerRow; col++) {
        const index = row * seatsPerRow + col;
        if (index < this.busSeats.length) {
          const seat = this.busSeats[index];
          seat.selected = this.selectedSeats.includes(seat.id);
          rowSeats.push(seat);
        }
      }
      if (rowSeats.length > 0) {
        rows.push(rowSeats);
      }
    }
    
    return rows;
  }

  searchTrips() {
    if (this.searchForm.invalid) return;
    
    this.searching = true;
    this.searchPerformed = true;
    
    // Simular búsqueda
    setTimeout(() => {
      const origin = this.searchForm.value.origin;
      const destination = this.searchForm.value.destination;
      
      this.availableTrips = [
        {
          id: 'trip-1',
          origin,
          destination,
          time: '08:00',
          cooperative: 'Flota Ambato',
          price: 15.00,
          bus: 'P-1234',
          type: 'Normal',
          availableSeats: 32,
          totalSeats: 44
        },
        {
          id: 'trip-2',
          origin,
          destination,
          time: '14:00',
          cooperative: 'TransEcuador',
          price: 18.00,
          bus: 'P-5678',
          type: 'VIP',
          availableSeats: 12,
          totalSeats: 30
        },
        {
          id: 'trip-3',
          origin,
          destination,
          time: '20:00',
          cooperative: 'Flota Ambato',
          price: 16.50,
          bus: 'P-9012',
          type: 'Normal',
          availableSeats: 28,
          totalSeats: 44
        }
      ];
      
      this.searching = false;
      if (this.availableTrips.length > 0) {
        this.snackBar.open(`${this.availableTrips.length} viajes encontrados`, 'Cerrar', { duration: 2000 });
      }
    }, 800);
  }

  selectTrip(trip: any) {
    this.selectedTrip = trip;
    this.selectedSeats = [];
    this.passengersArray.clear();
    this.stepper.next();
  }

  onSeatSelected(seatIdOrSeat: string | any) {
    const seatId = typeof seatIdOrSeat === 'string' ? seatIdOrSeat : seatIdOrSeat.id;
    const index = this.selectedSeats.indexOf(seatId);
    if (index > -1) {
      this.selectedSeats.splice(index, 1);
      this.passengersArray.removeAt(index);
    } else {
      this.selectedSeats.push(seatId);
      const passengerGroup = this.fb.group({
        name: ['', Validators.required],
        dni: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(10)]],
        isMinor: [false],
        isDisabled: [false],
        isSenior: [false]
      });
      this.passengersArray.push(passengerGroup);
    }
    this.calculateTotal();
  }

  removePassenger(index: number) {
    this.selectedSeats.splice(index, 1);
    this.passengersArray.removeAt(index);
    this.calculateTotal();
  }

  getSeatNumber(seatId: string): string {
    return seatId.replace('seat-', '');
  }

  getPassengerName(index: number): string {
    const passenger = this.passengersArray.at(index);
    return passenger?.get('name')?.value || 'Sin nombre';
  }

  getPassenger(index: number): any {
    return this.passengersArray.at(index)?.value;
  }

  calculatePassengerPrice(index: number): number {
    if (!this.selectedTrip) return 0;
    let price = this.selectedTrip.price;
    const passenger = this.passengersArray.at(index)?.value;
    if (passenger?.isMinor || passenger?.isDisabled || passenger?.isSenior) {
      price *= 0.5;
    }
    return price;
  }

  calculateTotal() {
    this.totalAmount = this.selectedSeats.reduce((sum, _, i) => {
      return sum + this.calculatePassengerPrice(i);
    }, 0);
  }

  formatPrice(price: number): string {
    return price.toFixed(2);
  }

  getSubtotal(): number {
    return this.totalAmount / 1.12;
  }

  getTax(): number {
    return this.totalAmount - this.getSubtotal();
  }

  passengersValid(): boolean {
    return this.passengersArray.controls.every(control => control.valid);
  }

  goToPayment() {
    this.router.navigate(['/dashboard/payments'], {
      queryParams: {
        amount: this.totalAmount,
        seats: this.selectedSeats.join(','),
        tripId: this.selectedTrip?.id
      }
    });
  }
}
