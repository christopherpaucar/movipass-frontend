import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MockDataService, Bus } from '../../../core/mock-data.service';
import { AuthService } from '../../../core/auth.service';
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
  templateUrl: './buses.component.html',
  styleUrls: ['./buses.component.scss']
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
    private snackBar: MatSnackBar,
    private authService: AuthService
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
    // Verificar que solo Admin o SuperAdmin pueden acceder
    const currentUser = this.authService.getCurrentUser();
    if (currentUser && currentUser.role !== 'admin' && currentUser.role !== 'superadmin') {
      this.snackBar.open('Solo los administradores pueden gestionar buses', 'Cerrar', { duration: 3000 });
      return;
    }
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
