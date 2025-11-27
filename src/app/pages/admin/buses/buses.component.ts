import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MockDataService, Bus } from '../../../core/mock-data.service';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';

interface BusFormData {
  bus_number: string;
  license_plate: string;
  chassis_vin: string;
  bus_manufacturer: string;
  model: string;
  year: number;
  capacity: number;
  bus_structure_id: number;
  cooperative_id: string;
  picture?: File;
}

interface BusStructure {
  id: number;
  name: string;
  layout: string;
}

@Component({
  selector: 'app-buses',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatTableModule,
    MatIconModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatTooltipModule
  ],
  template: `
    <div class="buses-container">
      <mat-card class="main-card">
        <mat-card-header>
          <div class="header-content">
            <mat-icon class="header-icon">directions_bus</mat-icon>
            <div>
              <mat-card-title>Gestión de Buses</mat-card-title>
              <mat-card-subtitle>Registra y administra la flota de vehículos</mat-card-subtitle>
            </div>
          </div>
        </mat-card-header>

        <mat-card-content>
          <!-- Formulario de creación -->
          <div class="form-section">
            <h3 class="section-title">
              <mat-icon>add_circle</mat-icon>
              Registrar Nuevo Bus
            </h3>

            <form [formGroup]="busForm" (ngSubmit)="onSubmit()" class="bus-form">
              <div class="form-grid">
                <!-- Primera fila -->
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Número de Unidad</mat-label>
                  <input matInput formControlName="bus_number" placeholder="Ej: 001" maxlength="10" />
                  <mat-icon matPrefix>confirmation_number</mat-icon>
                  <mat-error *ngIf="busForm.get('bus_number')?.hasError('required')">
                    El número de unidad es requerido
                  </mat-error>
                </mat-form-field>

                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Placa</mat-label>
                  <input matInput formControlName="license_plate" placeholder="Ej: ABC-1234" maxlength="8" />
                  <mat-icon matPrefix>local_taxi</mat-icon>
                  <mat-error *ngIf="busForm.get('license_plate')?.hasError('required')">
                    La placa es requerida
                  </mat-error>
                </mat-form-field>

                <!-- Segunda fila -->
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Número de Chasis (VIN)</mat-label>
                  <input matInput formControlName="chassis_vin" placeholder="Ej: 1HGBH41JXMN109186" />
                  <mat-icon matPrefix>settings</mat-icon>
                  <mat-error *ngIf="busForm.get('chassis_vin')?.hasError('required')">
                    El número de chasis es requerido
                  </mat-error>
                </mat-form-field>

                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Fabricante</mat-label>
                  <input matInput formControlName="bus_manufacturer" placeholder="Ej: Mercedes-Benz, Volvo" />
                  <mat-icon matPrefix>precision_manufacturing</mat-icon>
                  <mat-error *ngIf="busForm.get('bus_manufacturer')?.hasError('required')">
                    El fabricante es requerido
                  </mat-error>
                </mat-form-field>

                <!-- Tercera fila -->
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Modelo</mat-label>
                  <input matInput formControlName="model" placeholder="Ej: Sprinter, 9700" />
                  <mat-icon matPrefix>category</mat-icon>
                  <mat-error *ngIf="busForm.get('model')?.hasError('required')">
                    El modelo es requerido
                  </mat-error>
                </mat-form-field>

                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Año</mat-label>
                  <input matInput type="number" formControlName="year" placeholder="Ej: 2024" min="1990" [max]="currentYear" />
                  <mat-icon matPrefix>calendar_today</mat-icon>
                  <mat-error *ngIf="busForm.get('year')?.hasError('required')">
                    El año es requerido
                  </mat-error>
                  <mat-error *ngIf="busForm.get('year')?.hasError('min') || busForm.get('year')?.hasError('max')">
                    El año debe estar entre 1990 y {{ currentYear }}
                  </mat-error>
                </mat-form-field>

                <!-- Cuarta fila -->
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Capacidad de Asientos</mat-label>
                  <input matInput type="number" formControlName="capacity" placeholder="Ej: 44" min="1" max="60" />
                  <mat-icon matPrefix>event_seat</mat-icon>
                  <mat-error *ngIf="busForm.get('capacity')?.hasError('required')">
                    La capacidad es requerida
                  </mat-error>
                  <mat-error *ngIf="busForm.get('capacity')?.hasError('min') || busForm.get('capacity')?.hasError('max')">
                    La capacidad debe estar entre 1 y 60 asientos
                  </mat-error>
                </mat-form-field>

                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Estructura de Asientos</mat-label>
                  <mat-select formControlName="bus_structure_id">
                    <mat-option *ngFor="let structure of busStructures" [value]="structure.id">
                      {{ structure.name }}
                    </mat-option>
                  </mat-select>
                  <mat-icon matPrefix>view_module</mat-icon>
                  <mat-error *ngIf="busForm.get('bus_structure_id')?.hasError('required')">
                    La estructura de asientos es requerida
                  </mat-error>
                </mat-form-field>

                <!-- Quinta fila - Imagen -->
                <div class="full-width image-upload-section">
                  <label class="upload-label">
                    <mat-icon>image</mat-icon>
                    <span>Imagen del Bus</span>
                  </label>
                  <div class="image-preview-container">
                    <div *ngIf="imagePreview" class="image-preview">
                      <img [src]="imagePreview" alt="Preview" />
                      <button type="button" mat-icon-button (click)="removeImage()" class="remove-btn">
                        <mat-icon>close</mat-icon>
                      </button>
                    </div>
                    <div *ngIf="!imagePreview" class="upload-placeholder">
                      <mat-icon>cloud_upload</mat-icon>
                      <p>Haz clic para seleccionar una imagen</p>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      (change)="onImageSelected($event)"
                      class="file-input"
                      #fileInput
                    />
                  </div>
                </div>
              </div>

              <div class="form-actions">
                <button mat-raised-button type="button" (click)="resetForm()" [disabled]="loading">
                  <mat-icon>refresh</mat-icon>
                  Limpiar
                </button>
                <button mat-raised-button color="primary" type="submit" [disabled]="busForm.invalid || loading">
                  <mat-icon *ngIf="!loading">save</mat-icon>
                  <mat-spinner *ngIf="loading" diameter="20" class="inline-spinner"></mat-spinner>
                  {{ loading ? 'Guardando...' : 'Registrar Bus' }}
                </button>
              </div>
            </form>
          </div>

          <!-- Lista de buses -->
          <div class="list-section">
            <h3 class="section-title">
              <mat-icon>list</mat-icon>
              Buses Registrados
            </h3>

            <div class="table-container">
              <table mat-table [dataSource]="dataSource" class="buses-table">
                <ng-container matColumnDef="bus_number">
                  <th mat-header-cell *matHeaderCellDef>N° Unidad</th>
                  <td mat-cell *matCellDef="let bus">{{ bus.bus_number || 'N/A' }}</td>
                </ng-container>

                <ng-container matColumnDef="license_plate">
                  <th mat-header-cell *matHeaderCellDef>Placa</th>
                  <td mat-cell *matCellDef="let bus">
                    <span class="chip">{{ bus.license_plate }}</span>
                  </td>
                </ng-container>

                <ng-container matColumnDef="bus_manufacturer">
                  <th mat-header-cell *matHeaderCellDef>Fabricante</th>
                  <td mat-cell *matCellDef="let bus">{{ bus.bus_manufacturer || 'N/A' }}</td>
                </ng-container>

                <ng-container matColumnDef="model">
                  <th mat-header-cell *matHeaderCellDef>Modelo</th>
                  <td mat-cell *matCellDef="let bus">{{ bus.model || 'N/A' }}</td>
                </ng-container>

                <ng-container matColumnDef="year">
                  <th mat-header-cell *matHeaderCellDef>Año</th>
                  <td mat-cell *matCellDef="let bus">{{ bus.year || 'N/A' }}</td>
                </ng-container>

                <ng-container matColumnDef="capacity">
                  <th mat-header-cell *matHeaderCellDef>Capacidad</th>
                  <td mat-cell *matCellDef="let bus">
                    <span class="chip accent">{{ bus.capacity || 0 }} asientos</span>
                  </td>
                </ng-container>

                <ng-container matColumnDef="actions">
                  <th mat-header-cell *matHeaderCellDef>Acciones</th>
                  <td mat-cell *matCellDef="let bus">
                    <button mat-icon-button color="primary" matTooltip="Editar" (click)="editBus(bus)">
                      <mat-icon>edit</mat-icon>
                    </button>
                    <button mat-icon-button color="warn" matTooltip="Eliminar" (click)="deleteBus(bus)">
                      <mat-icon>delete</mat-icon>
                    </button>
                  </td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
              </table>
            </div>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .buses-container {
      padding: 24px;
      max-width: 1400px;
      margin: 0 auto;
    }

    .main-card {
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      border-radius: 12px;
    }

    .header-content {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .header-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: #1976d2;
    }

    .form-section, .list-section {
      margin-top: 32px;
    }

    .section-title {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #1976d2;
      margin-bottom: 24px;
      font-size: 20px;
      font-weight: 500;
    }

    .bus-form {
      background: #f5f5f5;
      padding: 24px;
      border-radius: 8px;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }

    .full-width {
      width: 100%;
    }

    .image-upload-section {
      grid-column: 1 / -1;
    }

    .upload-label {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 12px;
      font-weight: 500;
      color: #666;
    }

    .image-preview-container {
      position: relative;
      border: 2px dashed #ddd;
      border-radius: 8px;
      padding: 16px;
      background: white;
      min-height: 200px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.3s;
    }

    .image-preview-container:hover {
      border-color: #1976d2;
      background: #f0f7ff;
    }

    .image-preview {
      position: relative;
      max-width: 100%;
      max-height: 300px;
    }

    .image-preview img {
      max-width: 100%;
      max-height: 300px;
      border-radius: 8px;
      object-fit: contain;
    }

    .remove-btn {
      position: absolute;
      top: -8px;
      right: -8px;
      background: #f44336;
      color: white;
    }

    .upload-placeholder {
      text-align: center;
      color: #999;
    }

    .upload-placeholder mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      margin-bottom: 8px;
    }

    .file-input {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      opacity: 0;
      cursor: pointer;
    }

    .form-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
      margin-top: 24px;
    }

    .inline-spinner {
      display: inline-block;
      margin-right: 8px;
    }

    .table-container {
      overflow-x: auto;
      margin-top: 16px;
    }

    .buses-table {
      width: 100%;
    }

    .buses-table th {
      background: #f5f5f5;
      font-weight: 600;
    }

    .chip {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 16px;
      background: #e3f2fd;
      color: #1976d2;
      font-weight: 500;
      font-size: 12px;
    }

    .chip.accent {
      background: #fff3e0;
      color: #f57c00;
    }

    @media (max-width: 768px) {
      .form-grid {
        grid-template-columns: 1fr;
      }

      .buses-container {
        padding: 16px;
      }
    }
  `]
})
export class BusesComponent implements OnInit {
  busForm: FormGroup;
  buses: any[] = [];
  busStructures: BusStructure[] = [];
  displayedColumns = ['bus_number', 'license_plate', 'bus_manufacturer', 'model', 'year', 'capacity', 'actions'];
  dataSource = new MatTableDataSource<any>([]);
  imagePreview: string | null = null;
  selectedImage: File | null = null;
  loading = false;
  currentYear = new Date().getFullYear();

  constructor(
    private fb: FormBuilder,
    private mock: MockDataService,
    private snackBar: MatSnackBar
  ) {
    this.busForm = this.fb.group({
      bus_number: ['', [Validators.required, Validators.maxLength(10)]],
      license_plate: ['', [Validators.required, Validators.maxLength(8)]],
      chassis_vin: ['', [Validators.required]],
      bus_manufacturer: ['', [Validators.required]],
      model: ['', [Validators.required]],
      year: [new Date().getFullYear(), [Validators.required, Validators.min(1990), Validators.max(this.currentYear)]],
      capacity: [44, [Validators.required, Validators.min(1), Validators.max(60)]],
      bus_structure_id: ['', [Validators.required]],
      cooperative_id: ['coop-1'] // TODO: Get from auth service
    });
  }

  ngOnInit(): void {
    this.loadBuses();
    this.loadBusStructures();
  }

  loadBuses(): void {
    this.loading = true;
    // Usar datos mock en lugar de API
    setTimeout(() => {
      const mockBuses = this.mock.listBuses().map(b => ({
        id: b.id,
        bus_number: b.id.replace('bus-', ''),
        license_plate: b.plate,
        bus_manufacturer: 'Mercedes-Benz',
        model: b.model || 'Sprinter',
        year: 2023,
        capacity: 44
      }));
      this.buses = mockBuses;
      this.dataSource.data = mockBuses;
      this.loading = false;
    }, 500);
  }

  loadBusStructures(): void {
    // TODO: Load from API when endpoint is available
    this.busStructures = [
      { id: 1, name: 'Normal - 44 Asientos', layout: 'normal' },
      { id: 2, name: 'VIP - 30 Asientos', layout: 'vip' },
      { id: 3, name: 'Semi-Cama - 38 Asientos', layout: 'semi-cama' }
    ];
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      this.selectedImage = file;
      
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imagePreview = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  removeImage(): void {
    this.imagePreview = null;
    this.selectedImage = null;
  }

  onSubmit(): void {
    if (this.busForm.invalid) {
      this.snackBar.open('Por favor, complete todos los campos requeridos', 'Cerrar', { duration: 3000 });
      return;
    }

    this.loading = true;
    const formData = this.busForm.value;

    // Create FormData for file upload
    const formDataToSend = new FormData();
    Object.keys(formData).forEach(key => {
      if (key !== 'picture') {
        formDataToSend.append(key, formData[key]);
      }
    });

    if (this.selectedImage) {
      formDataToSend.append('picture', this.selectedImage);
    }

    // Simular guardado con datos mock
    setTimeout(() => {
      const newBus: Bus = {
        id: `bus-${Date.now()}`,
        cooperativeId: 'coop-1',
        plate: formData.license_plate,
        model: formData.model
      };
      this.mock.addBus(newBus);
      this.snackBar.open('Bus registrado exitosamente', 'Cerrar', { duration: 3000 });
      this.resetForm();
      this.loadBuses();
      this.loading = false;
    }, 800);
  }

  resetForm(): void {
    this.busForm.reset({
      year: new Date().getFullYear(),
      capacity: 44,
      cooperative_id: 'coop-1'
    });
    this.removeImage();
  }

  editBus(bus: any): void {
    // TODO: Implement edit functionality
    this.snackBar.open('Funcionalidad de edición próximamente', 'Cerrar', { duration: 3000 });
  }

  deleteBus(bus: any): void {
    if (confirm('¿Está seguro de eliminar este bus?')) {
      this.loading = true;
      // Simular eliminación con datos mock
      setTimeout(() => {
        // Buscar el bus en los datos mock por placa
        const mockBuses = this.mock.listBuses();
        const busToDelete = mockBuses.find(b => b.plate === bus.license_plate);
        if (busToDelete) {
          this.mock.removeBus(busToDelete.id);
        }
        this.snackBar.open('Bus eliminado exitosamente', 'Cerrar', { duration: 3000 });
        this.loadBuses();
        this.loading = false;
      }, 500);
    }
  }
}
