import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MockDataService } from '../../../core/mock-data.service';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-frequencies',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatTableModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <mat-card>
      <mat-card-header>
        <mat-card-title>Frecuencias</mat-card-title>
      </mat-card-header>
      <mat-card-content>
        <form (ngSubmit)="add()" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:16px">
          <mat-form-field appearance="outline"><input matInput placeholder="Origen" [(ngModel)]="origin" name="origin" required /></mat-form-field>
          <mat-form-field appearance="outline"><input matInput placeholder="Destino" [(ngModel)]="destination" name="destination" required /></mat-form-field>
          <mat-form-field appearance="outline"><input matInput placeholder="Hora" [(ngModel)]="time" name="time" type="time" required /></mat-form-field>
          <button mat-flat-button color="primary" type="submit">Agregar</button>
        </form>

        <table mat-table [dataSource]="dataSource" class="full">
          <ng-container matColumnDef="origin"><th mat-header-cell *matHeaderCellDef>Origen</th><td mat-cell *matCellDef="let f">{{f.origin}}</td></ng-container>
          <ng-container matColumnDef="destination"><th mat-header-cell *matHeaderCellDef>Destino</th><td mat-cell *matCellDef="let f">{{f.destination}}</td></ng-container>
          <ng-container matColumnDef="time"><th mat-header-cell *matHeaderCellDef>Hora</th><td mat-cell *matCellDef="let f">{{f.time}}</td></ng-container>
          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
        </table>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`.full { width:100%; margin-top:12px }`]
})
export class FrequenciesComponent implements OnInit {
  frequencies: any[] = [];
  displayedColumns = ['origin','destination','time'];
  dataSource = new MatTableDataSource<any>([]);
  origin = '';
  destination = '';
  time = '';

  constructor(private mock: MockDataService) {}

  ngOnInit(): void { this.load(); }

  load() { 
    this.frequencies = this.mock.listFrequencies();
    this.dataSource.data = this.frequencies;
  }

  add() {
    const id = `freq-${Date.now()}`;
    this.mock.addFrequency({ id, cooperativeId: 'coop-1', origin: this.origin, destination: this.destination, time: this.time });
    this.origin = ''; this.destination = ''; this.time = '';
    this.load();
  }
}
