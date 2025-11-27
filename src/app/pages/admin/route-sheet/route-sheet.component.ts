import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MockDataService } from '../../../core/mock-data.service';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatRadioModule } from '@angular/material/radio';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-route-sheet',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    MatCardModule, MatSelectModule, MatFormFieldModule, MatButtonModule,
    MatIconModule, MatChipsModule, MatDividerModule, MatRadioModule,
    MatSnackBarModule, MatProgressSpinnerModule, MatTooltipModule
  ],
  templateUrl: './route-sheet.component.html',
  styleUrls: ['./route-sheet.component.scss']
})
export class RouteSheetComponent implements OnInit {
  cooperatives: any[] = [];
  freqs: any[] = [];
  buses: any[] = [];
  selectedCoop: string | null = null;
  selectedFreqs: string[] = [];
  selectedBuses: string[] = [];
  assignments: { freq: string; bus: string }[] = [];
  generationMode: 'manual' | 'automatic' = 'manual';

  constructor(
    private mock: MockDataService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.cooperatives = this.mock.listCooperatives();
  }

  onCoopChange() {
    this.freqs = this.mock.listFrequencies(this.selectedCoop || undefined);
    this.buses = this.mock.listBuses(this.selectedCoop || undefined);
    this.selectedFreqs = [];
    this.selectedBuses = [];
    this.assignments = [];
  }

  generate() {
    if (!this.selectedCoop || this.selectedFreqs.length === 0 || this.selectedBuses.length === 0) {
      this.snackBar.open('Por favor complete todos los campos', 'Cerrar', { duration: 3000 });
      return;
    }

    this.assignments = [];
    
    if (this.generationMode === 'automatic') {
      // Asignación automática: distribuir buses de forma equitativa
      for (let i = 0; i < this.selectedFreqs.length; i++) {
        const freqId = this.selectedFreqs[i];
        const busIndex = i % this.selectedBuses.length;
        const busId = this.selectedBuses[busIndex];
        this.assignments.push({ freq: freqId, bus: busId });
      }
      this.snackBar.open('Hoja de ruta generada automáticamente', 'Cerrar', { duration: 3000 });
    } else {
      // Asignación manual: cada frecuencia con su bus correspondiente
      for (let i = 0; i < this.selectedFreqs.length; i++) {
        const freqId = this.selectedFreqs[i];
        const busId = this.selectedBuses[i] || this.selectedBuses[i % this.selectedBuses.length] || 'SIN BUS';
        this.assignments.push({ freq: freqId, bus: busId });
      }
      this.snackBar.open('Hoja de ruta generada manualmente', 'Cerrar', { duration: 3000 });
    }
  }

  getFrequencyInfo(freqId: string): string {
    const freq = this.freqs.find(f => f.id === freqId);
    return freq ? `${freq.origin} → ${freq.destination}` : 'Frecuencia desconocida';
  }

  getFrequencyTime(freqId: string): string {
    const freq = this.freqs.find(f => f.id === freqId);
    return freq ? freq.time : '';
  }

  getBusPlate(busId: string): string {
    const bus = this.buses.find(b => b.id === busId);
    return bus ? bus.plate : busId;
  }

  getUniqueBuses(): string[] {
    return [...new Set(this.assignments.map(a => a.bus))];
  }

  getUnassignedBuses(): string[] {
    const assigned = this.getUniqueBuses();
    return this.selectedBuses.filter(b => !assigned.includes(b));
  }

  exportRouteSheet() {
    this.snackBar.open('Funcionalidad de exportación próximamente', 'Cerrar', { duration: 3000 });
  }

  printRouteSheet() {
    window.print();
  }
}
