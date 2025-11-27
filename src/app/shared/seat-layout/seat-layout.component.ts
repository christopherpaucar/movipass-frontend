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
  templateUrl: './seat-layout.component.html',
  styleUrls: ['./seat-layout.component.scss']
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
