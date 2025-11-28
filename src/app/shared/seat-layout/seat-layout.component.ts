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

export interface MultiFloorLayout {
  floor1: Seat[][];
  floor2?: Seat[][];
}

@Component({
  selector: 'app-seat-layout',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './seat-layout.component.html',
  styleUrls: ['./seat-layout.component.scss']
})
export class SeatLayoutComponent {
  @Input() layout: Seat[][] | MultiFloorLayout = [];
  @Input() selectable: boolean = true;
  @Output() seatSelected = new EventEmitter<Seat>();
  @Output() seatDeselected = new EventEmitter<Seat>();

  get isMultiFloor(): boolean {
    return typeof this.layout === 'object' && 'floor1' in this.layout;
  }

  get seatRows(): Seat[][] {
    if (this.isMultiFloor) {
      return (this.layout as MultiFloorLayout).floor1 || [];
    }
    return this.layout as Seat[][];
  }

  get floor2Rows(): Seat[][] {
    if (this.isMultiFloor) {
      return (this.layout as MultiFloorLayout).floor2 || [];
    }
    return [];
  }

  getMiddleRow(): number {
    return Math.floor(this.seatRows.length / 2) - 1;
  }

  getLeftSeats(row: Seat[]): Seat[] {
    // Dividir la fila en dos: primeros asientos a la izquierda
    const midPoint = Math.ceil(row.length / 2);
    return row.slice(0, midPoint);
  }

  getRightSeats(row: Seat[]): Seat[] {
    // Dividir la fila en dos: últimos asientos a la derecha
    const midPoint = Math.ceil(row.length / 2);
    return row.slice(midPoint);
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
