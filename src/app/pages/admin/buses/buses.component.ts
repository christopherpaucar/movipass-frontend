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
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatDividerModule } from '@angular/material/divider';
import { BusLayoutEditorComponent, BusLayoutConfig } from '../../../shared/bus-layout-editor/bus-layout-editor.component';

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
    MatTooltipModule,
    MatCheckboxModule,
    MatExpansionModule,
    MatDividerModule,
    MatChipsModule,
    BusLayoutEditorComponent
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
  busTypes = [
    { value: 'single_floor', label: 'Un Piso', icon: 'directions_bus' },
    { value: 'double_floor', label: 'Dos Pisos', icon: 'airport_shuttle' },
    { value: 'articulated', label: 'Articulado', icon: 'tram' }
  ];
  busLayoutConfig?: BusLayoutConfig;

  constructor(
    private fb: FormBuilder,
    private mock: MockDataService,
    private snackBar: MatSnackBar,
    private authService: AuthService
  ) {
    this.busForm = this.fb.group({
      // Información básica
      bus_number: ['', [Validators.required, Validators.maxLength(10)]],
      license_plate: ['', [Validators.required, Validators.maxLength(8)]],
      chassis_vin: ['', [Validators.required]],
      bus_manufacturer: ['', [Validators.required]],
      model: ['', [Validators.required]],
      year: [new Date().getFullYear(), [Validators.required, Validators.min(1990), Validators.max(this.currentYear)]],
      capacity: [44, [Validators.required]],
      bus_structure_id: ['', [Validators.required]],
      cooperative_id: ['coop-1'],
      
      // Tipo de bus y carrocería
      bus_type: ['single_floor', [Validators.required]],
      bodywork_manufacturer: [''],
      bodywork_model: [''],
      
      // Layout del bus (se guardará como JSON)
      bus_layout: [null],
      
      // Características del bus
      features: this.fb.group({
        has_tv: [false],
        has_wifi: [false],
        has_air_conditioning: [true],
        has_bathroom: [true],
        bathrooms_per_floor: [1, [Validators.min(0), Validators.max(3)]],
        has_reclining_seats: [false],
        has_usb_ports: [false],
        has_entertainment_system: [false],
        has_reading_lights: [false],
        has_curtains: [true]
      })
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
    
    // Agregar validación dinámica según el tipo de bus
    this.busForm.get('bus_type')?.valueChanges.subscribe(busType => {
      this.updateCapacityValidation(busType);
    });
    
    // Validación inicial
    this.updateCapacityValidation(this.busForm.get('bus_type')?.value || 'single_floor');
  }

  updateCapacityValidation(busType: string): void {
    const capacityControl = this.busForm.get('capacity');
    if (!capacityControl) return;
    
    try {
      if (busType === 'double_floor') {
        // Dos pisos: 60 a 80 asientos
        capacityControl.setValidators([
          Validators.required,
          Validators.min(60),
          Validators.max(80)
        ]);
        if (!capacityControl.value || capacityControl.value < 60) {
          capacityControl.setValue(60, { emitEvent: false });
        } else if (capacityControl.value > 80) {
          capacityControl.setValue(80, { emitEvent: false });
        }
      } else {
        // Un piso: 30 a 44 asientos
        capacityControl.setValidators([
          Validators.required,
          Validators.min(30),
          Validators.max(44)
        ]);
        if (!capacityControl.value || capacityControl.value < 30) {
          capacityControl.setValue(30, { emitEvent: false });
        } else if (capacityControl.value > 44) {
          capacityControl.setValue(44, { emitEvent: false });
        }
      }
      capacityControl.updateValueAndValidity({ emitEvent: false });
    } catch (error) {
      console.error('Error al actualizar validación de capacidad:', error);
    }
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
        cooperativeId: formData.cooperative_id || 'coop-1',
        plate: formData.license_plate,
        model: formData.model,
        bus_layout: formData.bus_layout, // Guardar el layout del bus
        capacity: formData.capacity,
        bus_type: formData.bus_type
      };
      this.mock.addBus(newBus);
      this.snackBar.open('Bus registrado exitosamente', 'Cerrar', { duration: 3000 });
      this.resetForm();
      this.loadBuses();
      this.loading = false;
    }, 800);
  }

  resetForm(): void {
    const busType = this.busForm.get('bus_type')?.value || 'single_floor';
    const defaultCapacity = busType === 'double_floor' ? 60 : 30;
    
    this.busForm.reset({
      year: new Date().getFullYear(),
      capacity: defaultCapacity,
      cooperative_id: 'coop-1',
      bus_type: 'single_floor',
      features: {
        has_tv: false,
        has_wifi: false,
        has_air_conditioning: true,
        has_bathroom: true,
        bathrooms_per_floor: 1,
        has_reclining_seats: false,
        has_usb_ports: false,
        has_entertainment_system: false,
        has_reading_lights: false,
        has_curtains: true
      }
    });
    this.removeImage();
    this.busLayoutConfig = undefined;
  }

  get featuresForm(): FormGroup {
    return this.busForm.get('features') as FormGroup;
  }

  get busType(): string {
    return this.busForm.get('bus_type')?.value || 'single_floor';
  }

  get hasBathroom(): boolean {
    return this.featuresForm.get('has_bathroom')?.value || false;
  }

  get maxBathrooms(): number {
    return this.busType === 'double_floor' ? 3 : 2;
  }

  onLayoutConfigChange(config: BusLayoutConfig) {
    this.busLayoutConfig = config;
    // Guardar el layout en el formulario
    this.busForm.patchValue({
      bus_layout: config,
      capacity: config.totalSeats
    }, { emitEvent: false });
    // Actualizar el número de pisos en el formulario si cambió
    if (config.numFloors === 2 && this.busForm.get('bus_type')?.value !== 'double_floor') {
      this.busForm.patchValue({ bus_type: 'double_floor' });
    } else if (config.numFloors === 1 && this.busForm.get('bus_type')?.value === 'double_floor') {
      this.busForm.patchValue({ bus_type: 'single_floor' });
    }
    // Guardar el layout como JSON string
    this.busForm.patchValue({ bus_layout: JSON.stringify(config) });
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
