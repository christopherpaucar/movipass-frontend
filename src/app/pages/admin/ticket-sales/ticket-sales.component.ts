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
import { SeatLayoutComponent, Seat } from '../../../shared/seat-layout/seat-layout.component';
import { Router } from '@angular/router';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { BusLayoutConfig, BusLayoutElement } from '../../../shared/bus-layout-editor/bus-layout-editor.component';
import { Bus } from '../../../core/mock-data.service';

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
  busLayoutConfig: BusLayoutConfig | null = null;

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

  getMockBusLayout(totalSeats: number, numFloors: number): BusLayoutConfig {
    // Generar un layout mock basado en la estructura del bus
    const floors: { [floor: number]: BusLayoutElement[] } = {};
    
    for (let floor = 1; floor <= numFloors; floor++) {
      const floorSeats = floor === 1 ? Math.min(totalSeats, 44) : (totalSeats > 44 ? totalSeats - 44 : 0);
      const seatsPerRow = 4;
      const floorRows = Math.ceil(floorSeats / seatsPerRow);
      const availableHeight = 88;
      const rowSpacing = floorRows > 1 ? availableHeight / (floorRows + 1) : availableHeight / 2;
      const startY = 3;
      
      const floorElements: BusLayoutElement[] = [];
      let seatCounter = floor === 1 ? 1 : Math.min(totalSeats, 44) + 1;
      
      // Generar asientos en estructura ordenada
      for (let row = 1; row <= floorRows; row++) {
        const rowY = startY + ((row - 1) * rowSpacing);
        const seatWidth = 6.5;
        const horizontalSpacing = 7;
        const leftSideCenter = 22.5;
        const rightSideCenter = 77.5;
        const seatsLeft = Math.floor(seatsPerRow / 2);
        const seatsRight = Math.ceil(seatsPerRow / 2);
        
        // Asientos lado izquierdo
        for (let i = 0; i < seatsLeft && seatCounter <= totalSeats; i++) {
          const totalLeftWidth = (seatsLeft * seatWidth) + ((seatsLeft - 1) * horizontalSpacing);
          const leftStartX = leftSideCenter - (totalLeftWidth / 2);
          
          floorElements.push({
            id: `seat-floor${floor}-row${row}-left-${i + 1}`,
            type: 'seat',
            name: `${seatCounter}`,
            seatType: seatCounter <= 8 ? 'vip' : 'normal',
            row: row,
            side: 'left',
            seatNumber: seatCounter++,
            position: {
              x: leftStartX + (i * (seatWidth + horizontalSpacing)),
              y: rowY
            }
          });
        }
        
        // Asientos lado derecho
        for (let i = 0; i < seatsRight && seatCounter <= totalSeats; i++) {
          const totalRightWidth = (seatsRight * seatWidth) + ((seatsRight - 1) * horizontalSpacing);
          const rightStartX = rightSideCenter - (totalRightWidth / 2);
          
          floorElements.push({
            id: `seat-floor${floor}-row${row}-right-${i + 1}`,
            type: 'seat',
            name: `${seatCounter}`,
            seatType: seatCounter <= 8 ? 'vip' : 'normal',
            row: row,
            side: 'right',
            seatNumber: seatCounter++,
            position: {
              x: rightStartX + (i * (seatWidth + horizontalSpacing)),
              y: rowY
            }
          });
        }
      }
      
      floors[floor] = floorElements;
    }
    
    return {
      numFloors,
      totalSeats,
      seatsPerRow: 4,
      floors
    };
  }

  getSeatLayout(): any[][] | { floor1: any[][], floor2?: any[][] } {
    // Si hay estructura del bus, usarla; si no, usar el método anterior
    if (this.busLayoutConfig && this.selectedTrip) {
      console.log('Usando layout del bus:', this.busLayoutConfig);
      return this.convertBusLayoutToSeatLayout(this.busLayoutConfig);
    }
    
    console.log('No hay layout del bus, usando método anterior');
    
    // Fallback al método anterior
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

  convertBusLayoutToSeatLayout(config: BusLayoutConfig): { floor1: any[][], floor2?: any[][] } {
    const result: { floor1: any[][], floor2?: any[][] } = { floor1: [] };
    
    // Procesar cada piso
    for (let floor = 1; floor <= config.numFloors; floor++) {
      const floorElements = config.floors[floor] || [];
      
      // Filtrar solo asientos y ordenarlos por fila y posición
      const seats = floorElements
        .filter(el => el.type === 'seat' && el.seatNumber)
        .sort((a, b) => {
          // Ordenar por fila, luego por posición X
          if (a.row !== b.row) {
            return (a.row || 0) - (b.row || 0);
          }
          return (a.position?.x || 0) - (b.position?.x || 0);
        });
      
      // Agrupar asientos por fila
      const rowsMap: { [row: number]: BusLayoutElement[] } = {};
      seats.forEach(seat => {
        const row = seat.row || 1;
        if (!rowsMap[row]) {
          rowsMap[row] = [];
        }
        rowsMap[row].push(seat);
      });
      
      // Convertir a formato Seat[][]
      const floorRows: Seat[][] = [];
      const sortedRows = Object.keys(rowsMap).map(Number).sort((a, b) => a - b);
      
      sortedRows.forEach(rowNum => {
        // Ordenar los elementos del bus antes de convertirlos a Seat
        const sortedElements = rowsMap[rowNum].sort((a, b) => {
          // Ordenar: izquierda primero, luego derecha, luego centro
          const getSideValue = (el: BusLayoutElement) => {
            if (el.side === 'left') return 0;
            if (el.side === 'right') return 1;
            return 2; // center
          };
          const aSide = getSideValue(a);
          const bSide = getSideValue(b);
          if (aSide !== bSide) return aSide - bSide;
          return (a.position?.x || 0) - (b.position?.x || 0);
        });
        
        // Convertir a Seat después de ordenar
        const rowSeats = sortedElements.map(el => this.convertBusElementToSeat(el));
        
        if (rowSeats.length > 0) {
          floorRows.push(rowSeats);
        }
      });
      
      if (floor === 1) {
        result.floor1 = floorRows;
      } else if (floor === 2) {
        result.floor2 = floorRows;
      }
    }
    
    return result;
  }

  convertBusElementToSeat(element: BusLayoutElement): Seat {
    // Determinar disponibilidad basada en el asiento (mock: algunos asientos ocupados aleatoriamente)
    // Usar el ID del asiento como semilla para mantener consistencia
    const seed = element.seatNumber || 0;
    const random = (seed * 9301 + 49297) % 233280;
    const isOccupied = (random / 233280) > 0.7;
    
    return {
      id: element.id,
      number: element.name || `${element.seatNumber}`,
      type: this.mapSeatType(element.seatType || 'normal'),
      available: !isOccupied,
      selected: this.selectedSeats.includes(element.id),
      row: element.row,
      column: element.side === 'left' ? 1 : element.side === 'right' ? 2 : 3
    };
  }

  mapSeatType(busSeatType: string): 'normal' | 'vip' | 'semi-cama' {
    switch (busSeatType) {
      case 'vip':
        return 'vip';
      case 'semi-cama':
        return 'semi-cama';
      case 'cama':
        return 'semi-cama'; // Mapear cama a semi-cama para el componente
      default:
        return 'normal';
    }
  }

  searchTrips() {
    if (this.searchForm.invalid) return;
    
    this.searching = true;
    this.searchPerformed = true;
    
    // Simular búsqueda
    setTimeout(() => {
      const origin = this.searchForm.value.origin;
      const destination = this.searchForm.value.destination;
      
      // Obtener buses disponibles con sus layouts
      const buses = this.mock.listBuses();
      
      // Función helper para obtener el layout del bus
      const getBusLayout = (bus: Bus, totalSeats: number) => {
        if (bus.bus_layout) {
          return bus.bus_layout;
        }
        // Si no tiene layout, generar uno mock basado en el tipo de bus
        const numFloors = bus.bus_type === 'double_floor' ? 2 : 1;
        return this.getMockBusLayout(totalSeats, numFloors);
      };
      
      // Buscar el bus de dos pisos
      const twoFloorBus = buses.find(b => b.bus_type === 'double_floor' && b.bus_layout);
      
      this.availableTrips = [
        {
          id: 'trip-1',
          origin,
          destination,
          time: '08:00',
          cooperative: 'Flota Ambato',
          price: 15.00,
          bus: buses[0]?.plate || 'P-1234',
          busId: buses[0]?.id || 'bus-1',
          type: 'Normal',
          availableSeats: 32,
          totalSeats: buses[0]?.capacity || 44,
          busLayout: getBusLayout(buses[0] || {} as Bus, buses[0]?.capacity || 44)
        },
        {
          id: 'trip-2',
          origin,
          destination,
          time: '14:00',
          cooperative: 'TransEcuador',
          price: 18.00,
          bus: buses[1]?.plate || 'P-5678',
          busId: buses[1]?.id || 'bus-2',
          type: 'VIP',
          availableSeats: 12,
          totalSeats: buses[1]?.capacity || 30,
          busLayout: getBusLayout(buses[1] || {} as Bus, buses[1]?.capacity || 30)
        },
        // Viaje con bus de dos pisos
        {
          id: 'trip-3',
          origin,
          destination,
          time: '20:00',
          cooperative: 'Flota Ambato',
          price: 20.00,
          bus: twoFloorBus?.plate || 'P-2000',
          busId: twoFloorBus?.id || 'bus-two-floor-1',
          type: 'Dos Pisos',
          availableSeats: 45,
          totalSeats: twoFloorBus?.capacity || 60,
          busLayout: getBusLayout(twoFloorBus || {} as Bus, twoFloorBus?.capacity || 60)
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
    
    // Obtener la estructura del bus del viaje seleccionado
    if (trip.busLayout) {
      // Si el layout viene como string, parsearlo
      this.busLayoutConfig = typeof trip.busLayout === 'string' 
        ? JSON.parse(trip.busLayout) 
        : trip.busLayout;
    } else if (trip.busId) {
      // Intentar obtener el layout del bus desde el mock data service
      const buses = this.mock.listBuses();
      const bus = buses.find(b => b.id === trip.busId);
      if (bus && bus.bus_layout) {
        // Si el layout viene como string, parsearlo
        this.busLayoutConfig = typeof bus.bus_layout === 'string' 
          ? JSON.parse(bus.bus_layout) 
          : bus.bus_layout;
      } else {
        // Generar layout mock basado en el número de asientos del viaje
        const numFloors = trip.totalSeats > 44 ? 2 : 1;
        this.busLayoutConfig = this.getMockBusLayout(trip.totalSeats, numFloors);
      }
    } else {
      // Generar layout mock basado en el número de asientos del viaje
      const numFloors = trip.totalSeats > 44 ? 2 : 1;
      this.busLayoutConfig = this.getMockBusLayout(trip.totalSeats, numFloors);
    }
    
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
