import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MockDataService } from '../../../core/mock-data.service';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-route-sheet',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatSelectModule, MatFormFieldModule, MatButtonModule],
  template: `
    <mat-card>
      <h3>Generador de Hoja de Ruta</h3>
      <div style="display:flex;gap:12px;align-items:center">
        <mat-form-field appearance="outline">
          <mat-select placeholder="Cooperativa" [(ngModel)]="selectedCoop" name="coop" (ngModelChange)="onCoopChange()">
            <mat-option *ngFor="let c of cooperatives" [value]="c.id">{{c.name}}</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-select multiple placeholder="Frecuencias" [(ngModel)]="selectedFreqs" name="freqs">
            <mat-option *ngFor="let f of freqs" [value]="f.id">{{f.origin}} - {{f.destination}} ({{f.time}})</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-select multiple placeholder="Buses disponibles" [(ngModel)]="selectedBuses" name="buses">
            <mat-option *ngFor="let b of buses" [value]="b.id">{{b.plate}}</mat-option>
          </mat-select>
        </mat-form-field>

        <button mat-flat-button color="primary" (click)="generate()">Generar</button>
      </div>

      <div *ngIf="assignments.length" style="margin-top:16px">
        <h4>Asignaciones</h4>
        <ol>
          <li *ngFor="let a of assignments">Frecuencia {{a.freq}} → Bus {{a.bus}}</li>
        </ol>
      </div>
    </mat-card>
  `,
})
export class RouteSheetComponent implements OnInit {
  cooperatives: any[] = [];
  freqs: any[] = [];
  buses: any[] = [];
  selectedCoop: string | null = null;
  selectedFreqs: string[] = [];
  selectedBuses: string[] = [];
  assignments: { freq: string; bus: string }[] = [];

  constructor(private mock: MockDataService) {}

  ngOnInit(): void { this.cooperatives = this.mock.listCooperatives(); }

  onCoopChange() {
    this.freqs = this.mock.listFrequencies(this.selectedCoop || undefined);
    this.buses = this.mock.listBuses(this.selectedCoop || undefined);
    this.selectedFreqs = [];
    this.selectedBuses = [];
    this.assignments = [];
  }

  generate() {
    // simple round-robin assignment: each frequency gets a bus in order; if fewer buses than freqs, mark missing
    this.assignments = [];
    for (let i = 0; i < this.selectedFreqs.length; i++) {
      const freqId = this.selectedFreqs[i];
      const bus = this.selectedBuses[i] || this.selectedBuses[i % this.selectedBuses.length] || 'SIN BUS';
      this.assignments.push({ freq: freqId, bus });
    }
  }
}
