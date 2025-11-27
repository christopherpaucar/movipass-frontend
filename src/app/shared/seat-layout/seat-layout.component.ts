import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

export interface Seat {
  id: string;
  number: string;
  type: 'normal' | 'vip' | 'semi-cama';
  available: boolean;
  selected?: boolean;
  row?: number;
  column?: number;
}

@Component({
  selector: 'app-seat-layout',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    <div class="seat-layout-container">
      <div class="bus-header">
        <div class="driver-area">
          <mat-icon>airline_seat_recline_normal</mat-icon>
          <span>Conductor</span>
        </div>
      </div>

      <div class="seat-layout">
        <div *ngFor="let row of seatRows; let rowIndex = index" class="seat-row">
          <div class="row-number">{{ rowIndex + 1 }}</div>
          <div class="seats-in-row">
            <div
              *ngFor="let seat of row"
              class="seat"
              [class.available]="seat.available && !seat.selected"
              [class.occupied]="!seat.available"
              [class.selected]="seat.selected"
              [class.vip]="seat.type === 'vip'"
              [class.semi-cama]="seat.type === 'semi-cama'"
              (click)="onSeatClick(seat)"
              [title]="getSeatTooltip(seat)"
            >
              <span class="seat-number">{{ seat.number }}</span>
              <mat-icon *ngIf="seat.type === 'vip'" class="vip-icon">star</mat-icon>
            </div>
          </div>
          <div class="aisle" *ngIf="rowIndex === getMiddleRow()">
            <span>Pasillo</span>
          </div>
        </div>
      </div>

      <div class="legend">
        <div class="legend-item">
          <div class="legend-seat available"></div>
          <span>Disponible</span>
        </div>
        <div class="legend-item">
          <div class="legend-seat occupied"></div>
          <span>Ocupado</span>
        </div>
        <div class="legend-item">
          <div class="legend-seat selected"></div>
          <span>Seleccionado</span>
        </div>
        <div class="legend-item">
          <div class="legend-seat vip"></div>
          <span>VIP</span>
        </div>
        <div class="legend-item">
          <div class="legend-seat semi-cama"></div>
          <span>Semi-Cama</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .seat-layout-container {
      background: #f5f5f5;
      padding: 24px;
      border-radius: 12px;
      max-width: 800px;
      margin: 0 auto;
    }

    .bus-header {
      text-align: center;
      margin-bottom: 24px;
      padding: 16px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 8px;
      color: white;
    }

    .driver-area {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }

    .seat-layout {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-bottom: 24px;
    }

    .seat-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .row-number {
      width: 30px;
      text-align: center;
      font-weight: bold;
      color: #666;
    }

    .seats-in-row {
      display: flex;
      gap: 8px;
      flex: 1;
    }

    .seat {
      width: 50px;
      height: 50px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.3s;
      position: relative;
      border: 2px solid #ddd;
      background: #e0e0e0;
      font-weight: 500;
      font-size: 12px;
    }

    .seat.available {
      background: #4caf50;
      color: white;
      border-color: #4caf50;
    }

    .seat.available:hover {
      background: #45a049;
      transform: scale(1.1);
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
    }

    .seat.occupied {
      background: #f44336;
      color: white;
      border-color: #f44336;
      cursor: not-allowed;
      opacity: 0.6;
    }

    .seat.selected {
      background: #2196f3;
      color: white;
      border-color: #2196f3;
      box-shadow: 0 0 0 3px rgba(33, 150, 243, 0.3);
    }

    .seat.vip {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      border-color: #f5576c;
    }

    .seat.semi-cama {
      background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      border-color: #00f2fe;
    }

    .vip-icon {
      position: absolute;
      top: -4px;
      right: -4px;
      font-size: 16px;
      width: 16px;
      height: 16px;
      color: #ffd700;
    }

    .aisle {
      width: 60px;
      text-align: center;
      color: #999;
      font-size: 12px;
    }

    .legend {
      display: flex;
      gap: 16px;
      justify-content: center;
      flex-wrap: wrap;
      padding: 16px;
      background: white;
      border-radius: 8px;
    }

    .legend-item {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .legend-seat {
      width: 30px;
      height: 30px;
      border-radius: 4px;
      border: 2px solid #ddd;
    }

    .legend-seat.available {
      background: #4caf50;
      border-color: #4caf50;
    }

    .legend-seat.occupied {
      background: #f44336;
      border-color: #f44336;
    }

    .legend-seat.selected {
      background: #2196f3;
      border-color: #2196f3;
    }

    .legend-seat.vip {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
    }

    .legend-seat.semi-cama {
      background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
    }

    @media (max-width: 768px) {
      .seat {
        width: 40px;
        height: 40px;
        font-size: 10px;
      }

      .seat-layout-container {
        padding: 16px;
      }
    }
  `]
})
export class SeatLayoutComponent {
  @Input() layout: Seat[][] = [];
  @Input() selectable: boolean = true;
  @Output() seatSelected = new EventEmitter<Seat>();
  @Output() seatDeselected = new EventEmitter<Seat>();

  get seatRows(): Seat[][] {
    return this.layout;
  }

  getMiddleRow(): number {
    return Math.floor(this.seatRows.length / 2) - 1;
  }

  onSeatClick(seat: Seat): void {
    if (!this.selectable || !seat.available) {
      return;
    }

    if (seat.selected) {
      seat.selected = false;
      this.seatDeselected.emit(seat);
    } else {
      seat.selected = true;
      this.seatSelected.emit(seat);
    }
  }

  getSeatTooltip(seat: Seat): string {
    if (!seat.available) {
      return `Asiento ${seat.number} - Ocupado`;
    }
    if (seat.selected) {
      return `Asiento ${seat.number} - Seleccionado`;
    }
    const typeLabel = seat.type === 'vip' ? 'VIP' : seat.type === 'semi-cama' ? 'Semi-Cama' : 'Normal';
    return `Asiento ${seat.number} - ${typeLabel} - Disponible`;
  }
}
