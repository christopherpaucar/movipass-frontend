import { Component, Input, Output, EventEmitter, OnInit, ViewChild, ElementRef, AfterViewInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatMenuModule } from '@angular/material/menu';

export interface BusLayoutElement {
  id: string;
  type: 'seat' | 'bathroom' | 'stairs';
  name?: string;
  seatType?: string;
  position: { x: number; y: number }; // Porcentajes
  row?: number;
  side?: 'left' | 'right' | 'center';
  seatNumber?: number;
}

export interface BusLayoutConfig {
  numFloors: number;
  totalSeats: number;
  seatsPerRow: number;
  floors: { [floor: number]: BusLayoutElement[] };
}

@Component({
  selector: 'app-bus-layout-editor',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MatCardModule,
    MatChipsModule,
    MatTooltipModule,
    MatDividerModule,
    MatDialogModule,
    MatMenuModule
  ],
  templateUrl: './bus-layout-editor.component.html',
  styleUrls: ['./bus-layout-editor.component.scss']
})
export class BusLayoutEditorComponent implements OnInit, AfterViewInit, OnChanges {
  @Input() initialConfig?: BusLayoutConfig;
  @Input() capacity?: number;
  @Input() busType?: string; // Tipo de bus: 'single_floor' o 'double_floor'
  @Output() configChange = new EventEmitter<BusLayoutConfig>();

  numFloors = 1;
  selectedFloor = 1;
  totalSeats = 44;
  seatsPerRow = 4; // 2 a cada lado
  
  ngOnInit() {
    // Actualizar número de pisos según el tipo de bus
    if (this.busType === 'double_floor') {
      this.numFloors = 2;
      this.selectedFloor = 1;
      if (!this.floorElements[2]) {
        this.floorElements[2] = [];
      }
    } else {
      this.numFloors = 1;
      this.selectedFloor = 1;
    }
    
    // Asegurar que el total de asientos esté dentro del rango permitido
    const minSeats = this.getMinSeats();
    const maxSeats = this.getMaxSeats();
    
    if (this.totalSeats < minSeats) {
      this.totalSeats = minSeats;
    } else if (this.totalSeats > maxSeats) {
      this.totalSeats = maxSeats;
    }
    
    if (this.capacity) {
      if (this.capacity < minSeats) {
        this.totalSeats = minSeats;
      } else if (this.capacity > maxSeats) {
        this.totalSeats = maxSeats;
      } else {
        this.totalSeats = this.capacity;
      }
    }
    
    if (this.initialConfig) {
      this.numFloors = this.initialConfig.numFloors;
      const configSeats = this.initialConfig.totalSeats || this.totalSeats;
      if (configSeats < minSeats) {
        this.totalSeats = minSeats;
      } else if (configSeats > maxSeats) {
        this.totalSeats = maxSeats;
      } else {
        this.totalSeats = configSeats;
      }
      this.seatsPerRow = this.initialConfig.seatsPerRow || 4;
      this.floorElements = { ...this.initialConfig.floors };
    } else {
      this.generateSeats();
    }
  }
  floorElements: { [floor: number]: BusLayoutElement[] } = { 1: [] };
  selectedElement: string | null = null;
  
  seatTypes = [
    { value: 'normal', label: 'Normal', color: '#1976d2' },
    { value: 'vip', label: 'VIP', color: '#ff9800' },
    { value: 'semi-cama', label: 'Semi-Cama', color: '#9c27b0' },
    { value: 'cama', label: 'Cama', color: '#f44336' }
  ];
  
  bathCounter = 1;
  stairsCounter = 1;
  isDragging = false;
  dragOffset = { x: 0, y: 0 };
  showSeatTypeMenu = false;
  selectedSeatForTypeChange: BusLayoutElement | null = null;

  @ViewChild('busContainer1', { static: false }) busContainer1!: ElementRef;
  @ViewChild('busContainer2', { static: false }) busContainer2!: ElementRef;

  constructor(private dialog: MatDialog) {}

  ngAfterViewInit() {
    this.setupDragAndDrop();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['busType']) {
      // Actualizar número de pisos cuando cambia el tipo de bus
      const newNumFloors = changes['busType'].currentValue === 'double_floor' ? 2 : 1;
      if (newNumFloors !== this.numFloors || changes['busType'].firstChange) {
        this.numFloors = newNumFloors;
        this.selectedFloor = 1;
        
        // Limpiar elementos existentes antes de cambiar
        if (newNumFloors === 2) {
          if (!this.floorElements[2]) {
            this.floorElements[2] = [];
          }
        } else {
          // Si cambia a un piso, eliminar el piso 2
          if (this.floorElements[2]) {
            delete this.floorElements[2];
          }
          if (this.selectedFloor === 2) {
            this.selectedFloor = 1;
          }
        }
        
        // Actualizar total de asientos según el nuevo número de pisos
        const minSeats = this.getMinSeats();
        const maxSeats = this.getMaxSeats();
        
        if (this.totalSeats < minSeats) {
          this.totalSeats = minSeats;
        } else if (this.totalSeats > maxSeats) {
          this.totalSeats = maxSeats;
        }
        
        // Regenerar asientos con el nuevo número de pisos
        this.generateSeats();
      }
    }
    if (changes['capacity'] && !changes['capacity'].firstChange) {
      const minSeats = this.getMinSeats();
      const maxSeats = this.getMaxSeats();
      if (changes['capacity'].currentValue) {
        const newCapacity = changes['capacity'].currentValue;
        if (newCapacity < minSeats) {
          this.totalSeats = minSeats;
        } else if (newCapacity > maxSeats) {
          this.totalSeats = maxSeats;
        } else {
          this.totalSeats = newCapacity;
        }
        this.generateSeats();
      }
    }
  }

  getMinSeats(): number {
    // El mínimo siempre es 30
    return 30;
  }

  getMaxSeats(): number {
    // Máximo 80 asientos en total (se distribuirán automáticamente en pisos)
    return 80;
  }

  onTotalSeatsBlur() {
    // Validar solo cuando el campo pierde el foco o se presiona Enter
    const minSeats = 30;
    const maxSeats = 80;
    
    // Si el valor está vacío o es inválido, establecer el mínimo
    if (!this.totalSeats || isNaN(this.totalSeats) || this.totalSeats < minSeats) {
      this.totalSeats = minSeats;
    } else if (this.totalSeats > maxSeats) {
      this.totalSeats = maxSeats;
    }
    
    // Si se ingresa más de 44 asientos, cambiar automáticamente a 2 pisos
    if (this.totalSeats > 44 && this.numFloors === 1) {
      this.numFloors = 2;
      this.selectedFloor = 1;
      if (!this.floorElements[2]) {
        this.floorElements[2] = [];
      }
    }
    
    // Si se ingresa 44 o menos asientos y está en 2 pisos, cambiar a 1 piso
    if (this.totalSeats <= 44 && this.numFloors === 2) {
      this.numFloors = 1;
      if (this.floorElements[2]) {
        delete this.floorElements[2];
      }
      if (this.selectedFloor === 2) {
        this.selectedFloor = 1;
      }
    }
    
    this.generateSeats();
  }

  onSeatsPerRowChange() {
    this.generateSeats();
  }

  generateSeats() {
    // Distribución de asientos: primer piso máximo 44, segundo piso los restantes
    let floor1Seats = Math.min(this.totalSeats, 44);
    let floor2Seats = this.totalSeats > 44 ? this.totalSeats - 44 : 0;
    
    // Guardar tipos de asiento existentes antes de limpiar
    const seatTypesMap: { [key: number]: string } = {};
    for (let floor = 1; floor <= this.numFloors; floor++) {
      if (this.floorElements[floor]) {
        this.floorElements[floor].forEach(el => {
          if (el.type === 'seat' && el.seatNumber) {
            seatTypesMap[el.seatNumber] = el.seatType || 'normal';
          }
        });
      }
    }
    
    // Limpiar solo los asientos, mantener baños y escaleras (excepto el baño de última fila que se regenera)
    for (let floor = 1; floor <= this.numFloors; floor++) {
      if (!this.floorElements[floor]) {
        this.floorElements[floor] = [];
      }
      // Mantener solo baños (excepto el de última fila) y escaleras
      this.floorElements[floor] = this.floorElements[floor].filter(
        el => el.type !== 'seat' && !(el.type === 'bathroom' && el.id.includes('lastrow'))
      );
    }

    // Generar asientos para cada piso
    for (let floor = 1; floor <= this.numFloors; floor++) {
      // Primer piso: máximo 44 asientos, segundo piso: los restantes
      const floorSeats = floor === 1 ? floor1Seats : floor2Seats;
      const floorRows = Math.ceil(floorSeats / this.seatsPerRow);
      
      // Calcular altura disponible (dejando espacio mínimo para baño al final)
      const availableHeight = 88; // 88% del contenedor, dejando 12% para baño
      const rowSpacing = floorRows > 1 ? availableHeight / (floorRows + 1) : availableHeight / 2; // Espaciado entre filas más compacto
      const startY = 3; // Inicio desde arriba (muy cerca del conductor)
      
      // Buscar si hay un baño existente de última fila para determinar su lado
      const existingBathroom = this.floorElements[floor].find(el => el.type === 'bathroom' && el.id.includes('lastrow'));
      const bathroomOnLeft = existingBathroom ? existingBathroom.position.x < 50 : false;
      
      // Calcular asientos para filas normales (todas menos la última)
      const normalRows = floorRows - 1;
      const normalRowsSeats = normalRows * this.seatsPerRow;
      // El contador de asientos: primer piso empieza en 1, segundo piso continúa desde donde terminó el primero
      let seatCounter = floor === 1 ? 1 : floor1Seats + 1;
      
      // Si es de dos pisos y estamos en el primer piso, reservar espacio para escaleras
      // Las escaleras ocupan el espacio de 4 asientos (11, 12, 15, 16) en la tercera fila
      const stairsRow = this.numFloors === 2 && floor === 1 ? 3 : 0;
      const stairsSeatNumbers = stairsRow > 0 ? [11, 12, 15, 16] : [];
      
      // Generar filas normales (todas menos la última)
      for (let row = 1; row <= normalRows; row++) {
        const seatsInThisRow = this.seatsPerRow;
        const seatsLeft = Math.floor(seatsInThisRow / 2);
        const seatsRight = Math.ceil(seatsInThisRow / 2);
        
        // Espaciado horizontal mejorado (más espacio entre asientos)
        const seatWidth = 6.5; // Ancho de cada asiento en porcentaje
        const horizontalSpacing = 7; // Espacio entre asientos
        
        // Centrar los asientos en cada lado del pasillo
        const leftSideCenter = 22.5; // Centro del lado izquierdo
        const rightSideCenter = 77.5; // Centro del lado derecho
        
        // Calcular posición inicial para centrar los asientos
        const totalLeftWidth = (seatsLeft * seatWidth) + ((seatsLeft - 1) * horizontalSpacing);
        const leftStartX = leftSideCenter - (totalLeftWidth / 2);
        
        const totalRightWidth = (seatsRight * seatWidth) + ((seatsRight - 1) * horizontalSpacing);
        const rightStartX = rightSideCenter - (totalRightWidth / 2);
        
        // Si esta es la fila de escaleras en el primer piso de un bus de dos pisos
        if (row === stairsRow && this.numFloors === 2 && floor === 1) {
          // Colocar escalera en el centro (ocupando el espacio de 4 asientos: 11, 12, 15, 16)
          const stairsWidth = (2 * seatWidth) + horizontalSpacing; // Ancho de 2 asientos + espacio
          const stairsX = 50 - (stairsWidth / 2); // Centrado
          const stairsY = startY + ((row - 1) * rowSpacing);
          
          // Verificar si ya existe una escalera
          const existingStairs = this.floorElements[floor].find(el => el.type === 'stairs' && el.id.includes('floor1'));
          if (!existingStairs) {
            const stairs: BusLayoutElement = {
              id: `stairs-floor${floor}-row${row}`,
              type: 'stairs',
              position: {
                x: stairsX,
                y: stairsY
              }
            };
            this.floorElements[floor].push(stairs);
          }
          
          // Saltar los 4 asientos que ocupa la escalera (11, 12, 15, 16)
          seatCounter += 4;
          continue; // Saltar toda la fila
        }
        
        // Asientos lado izquierdo
        for (let i = 0; i < seatsLeft; i++) {
          const seatNumber = seatCounter++;
          // Verificar que no exceda el total de asientos ni el máximo del piso
          const maxSeatForFloor = floor === 1 ? floor1Seats : this.totalSeats;
          if (seatNumber > this.totalSeats || seatNumber > maxSeatForFloor) break;
          
          const seat: BusLayoutElement = {
            id: `seat-floor${floor}-row${row}-left-${i + 1}`,
            type: 'seat',
            name: `${seatNumber}`,
            seatType: seatTypesMap[seatNumber] || 'normal',
            row: row,
            side: 'left',
            seatNumber: seatNumber,
            position: {
              x: leftStartX + (i * (seatWidth + horizontalSpacing)),
              y: startY + ((row - 1) * rowSpacing)
            }
          };
          this.floorElements[floor].push(seat);
        }
        
        // Asientos lado derecho
        for (let i = 0; i < seatsRight; i++) {
          const seatNumber = seatCounter++;
          // Verificar que no exceda el total de asientos ni el máximo del piso
          const maxSeatForFloor = floor === 1 ? floor1Seats : this.totalSeats;
          if (seatNumber > this.totalSeats || seatNumber > maxSeatForFloor) break;
          
          const seat: BusLayoutElement = {
            id: `seat-floor${floor}-row${row}-right-${i + 1}`,
            type: 'seat',
            name: `${seatNumber}`,
            seatType: seatTypesMap[seatNumber] || 'normal',
            row: row,
            side: 'right',
            seatNumber: seatNumber,
            position: {
              x: rightStartX + (i * (seatWidth + horizontalSpacing)),
              y: startY + ((row - 1) * rowSpacing)
            }
          };
          this.floorElements[floor].push(seat);
        }
      }
      
      // Generar última fila: 4 asientos seguidos + baño al lado
      if (floorRows > 0) {
        const row = floorRows;
        const seatWidth = 6.5;
        const horizontalSpacing = 7;
        const bathroomWidth = 8;
        const bathroomSpacing = 3;
        
        // Calcular posición de los 4 asientos
        const totalSeatsWidth = (4 * seatWidth) + (3 * horizontalSpacing);
        const totalWidth = totalSeatsWidth + bathroomWidth + bathroomSpacing;
        const startX = (100 - totalWidth) / 2; // Centrar todo el conjunto
        
        let currentX = startX;
        
        // Los últimos 4 asientos de este piso
        // Para el primer piso: últimos 4 asientos del piso 1 (máximo 44)
        // Para el segundo piso: últimos 4 asientos del total
        const lastRowSeatStart = floor === 1 
          ? Math.max(1, floorSeats - 3) 
          : Math.max(floor1Seats + 1, this.totalSeats - 3);
        
        // Asegurar que no exceda el total de asientos del piso
        const maxSeatForFloor = floor === 1 ? floor1Seats : this.totalSeats;
        
        if (bathroomOnLeft) {
          // Baño a la izquierda
          if (existingBathroom) {
            existingBathroom.position.x = currentX;
            existingBathroom.position.y = startY + ((row - 1) * rowSpacing);
          } else {
            const bathroom: BusLayoutElement = {
              id: `bath-floor${floor}-lastrow`,
              type: 'bathroom',
              position: {
                x: currentX,
                y: startY + ((row - 1) * rowSpacing)
              }
            };
            this.floorElements[floor].push(bathroom);
          }
          currentX += bathroomWidth + bathroomSpacing;
        }
        
        // Colocar los 4 asientos seguidos
        for (let i = 0; i < 4; i++) {
          const seatNumber = lastRowSeatStart + i;
          // Verificar que no exceda el total de asientos ni el máximo del piso
          if (seatNumber > this.totalSeats || seatNumber > maxSeatForFloor) break;
          
          const seat: BusLayoutElement = {
            id: `seat-floor${floor}-row${row}-seat${i + 1}`,
            type: 'seat',
            name: `${seatNumber}`,
            seatType: seatTypesMap[seatNumber] || 'normal',
            row: row,
            side: 'center',
            seatNumber: seatNumber,
            position: {
              x: currentX + (i * (seatWidth + horizontalSpacing)),
              y: startY + ((row - 1) * rowSpacing)
            }
          };
          this.floorElements[floor].push(seat);
        }
        
        if (!bathroomOnLeft) {
          // Baño a la derecha
          currentX += (4 * seatWidth) + (3 * horizontalSpacing) + bathroomSpacing;
          if (existingBathroom) {
            existingBathroom.position.x = currentX;
            existingBathroom.position.y = startY + ((row - 1) * rowSpacing);
          } else {
            const bathroom: BusLayoutElement = {
              id: `bath-floor${floor}-lastrow`,
              type: 'bathroom',
              position: {
                x: currentX,
                y: startY + ((row - 1) * rowSpacing)
              }
            };
            this.floorElements[floor].push(bathroom);
          }
        }
      }
    }
    
    this.emitConfig();
  }

  isNumFloorsDisabled(): boolean {
    // Deshabilitar si hay asientos en el piso 1
    const floor1Elements = this.floorElements[1] || [];
    const hasSeats = floor1Elements.some(el => el.type === 'seat');
    return hasSeats;
  }

  onNumFloorsChange() {
    if (this.numFloors === 2 && !this.floorElements[2]) {
      this.floorElements[2] = [];
      // Si cambia a 2 pisos y hay menos de 45 asientos, ajustar a 45 para que tenga sentido tener 2 pisos
      if (this.totalSeats <= 44) {
        this.totalSeats = 45; // 44 en primer piso + 1 en segundo
      } else if (this.totalSeats > 80) {
        this.totalSeats = 80;
      }
    }
    if (this.numFloors === 1 && this.floorElements[2]) {
      delete this.floorElements[2];
      if (this.selectedFloor === 2) {
        this.selectedFloor = 1;
      }
      // Si cambia a 1 piso, ajustar asientos a máximo 44
      if (this.totalSeats > 44) {
        this.totalSeats = 44;
      } else if (this.totalSeats < 30) {
        this.totalSeats = 30;
      }
    }
    this.generateSeats();
  }

  addBathroom() {
    // El baño se genera automáticamente en la última fila
    // Si no existe, regenerar asientos para crearlo
    const existingBathroom = this.floorElements[this.selectedFloor]?.find(el => el.type === 'bathroom' && el.id.includes('lastrow'));
    if (!existingBathroom) {
      this.generateSeats();
    }
  }

  addStairs() {
    if (this.numFloors === 1) return;
    
    const newElement: BusLayoutElement = {
      id: `stairs-${this.stairsCounter}`,
      type: 'stairs',
      position: { x: 45, y: 30 }
    };
    
    this.stairsCounter++;
    
    if (!this.floorElements[this.selectedFloor]) {
      this.floorElements[this.selectedFloor] = [];
    }
    
    this.floorElements[this.selectedFloor].push(newElement);
    this.emitConfig();
  }

  removeSelectedElement() {
    if (this.selectedElement) {
      this.floorElements[this.selectedFloor] = this.floorElements[this.selectedFloor].filter(
        el => el.id !== this.selectedElement
      );
      this.selectedElement = null;
      this.emitConfig();
    }
  }

  selectElement(elementId: string, event?: MouseEvent) {
    if (event) {
      event.stopPropagation();
    }
    // Si ya está seleccionado, mantenerlo seleccionado (no deseleccionar)
    if (this.selectedElement !== elementId) {
      this.selectedElement = elementId;
    }
    
    if (this.selectedElement) {
      const element = this.floorElements[this.selectedFloor].find(el => el.id === elementId);
      if (element?.type === 'seat') {
        this.selectedSeatForTypeChange = { ...element };
      } else {
        this.selectedSeatForTypeChange = null;
      }
    } else {
      this.selectedSeatForTypeChange = null;
    }
  }

  changeSeatType(seatType: string) {
    if (this.selectedElement && this.selectedSeatForTypeChange) {
      const index = this.floorElements[this.selectedFloor].findIndex(
        el => el.id === this.selectedElement
      );
      if (index !== -1) {
        this.floorElements[this.selectedFloor][index].seatType = seatType;
        // Mantener el número del asiento
        this.floorElements[this.selectedFloor][index].name = 
          `${this.floorElements[this.selectedFloor][index].seatNumber || ''}`;
        // Actualizar la referencia del asiento seleccionado
        this.selectedSeatForTypeChange = { ...this.floorElements[this.selectedFloor][index] };
        this.emitConfig();
      }
    }
  }

  getMinHeight(): number {
    const seatsPerFloor = Math.ceil(this.totalSeats / this.numFloors);
    const floorRows = Math.ceil(seatsPerFloor / this.seatsPerRow);
    // Altura ajustada dinámicamente: 42px por fila + 70px para header + 60px para baño + 30px de margen
    // El contenedor se ajusta exactamente al número de filas, más compacto
    const calculatedHeight = (floorRows * 42) + 160;
    // Mínimo 400px para 30 asientos (aprox 8 filas), máximo 1000px
    return Math.max(400, Math.min(calculatedHeight, 1000));
  }

  getBusContainer(): HTMLElement | null {
    const containerId = `bus-container-${this.selectedFloor}`;
    return document.getElementById(containerId);
  }

  setupDragAndDrop() {
    // El drag and drop se manejará en el template con eventos
  }

  onElementMouseDown(event: MouseEvent, element: BusLayoutElement) {
    // Solo permitir arrastrar baños y escaleras, no asientos
    if (element.type === 'seat') {
      // Para asientos, solo seleccionar, no arrastrar
      event.preventDefault();
      event.stopPropagation();
      this.selectElement(element.id, event);
      return;
    }
    
    // Si es un baño de la última fila, permitir moverlo y recalcular asientos
    if (element.type === 'bathroom' && element.id.includes('lastrow')) {
      event.preventDefault();
      event.stopPropagation();
      this.selectedElement = element.id;
      this.isDragging = true;
      
      const container = this.getBusContainer();
      if (!container) return;

      const containerRect = container.getBoundingClientRect();
      const elementRect = (event.target as HTMLElement).closest('.bus-element')?.getBoundingClientRect();
      
      if (elementRect) {
        this.dragOffset = {
          x: event.clientX - elementRect.left,
          y: event.clientY - elementRect.top
        };
      }
      
      const bathroomElement = element; // Guardar referencia
      
      const onMouseMove = (e: MouseEvent) => {
        if (!this.isDragging || !container) return;

        const containerRect = container.getBoundingClientRect();
        let newX = ((e.clientX - containerRect.left - this.dragOffset.x) / containerRect.width) * 100;
        
        // Limitar dentro del contenedor
        newX = Math.max(5, Math.min(95, newX));
        
        // Determinar si el baño está a la izquierda o derecha
        const bathroomOnLeft = newX < 50;
        const previousBathroomOnLeft = bathroomElement.position.x < 50;
        
        // Si cambió de lado, recalcular asientos de la última fila
        if (bathroomOnLeft !== previousBathroomOnLeft) {
          this.recalculateLastRowSeats(bathroomOnLeft);
        } else {
          // Solo actualizar posición del baño
          const index = this.floorElements[this.selectedFloor].findIndex(el => el.id === bathroomElement.id);
          if (index !== -1) {
            this.floorElements[this.selectedFloor][index].position.x = newX;
            this.emitConfig();
          }
        }
      };

      const onMouseUp = () => {
        this.isDragging = false;
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
      };

      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
      return;
    }
    
    event.preventDefault();
    event.stopPropagation();
    
    this.selectedElement = element.id;
    this.isDragging = true;

    const container = this.getBusContainer();
    if (!container) return;

    const containerRect = container.getBoundingClientRect();
    const elementRect = (event.target as HTMLElement).closest('.bus-element')?.getBoundingClientRect();
    
    if (elementRect) {
      this.dragOffset = {
        x: event.clientX - elementRect.left,
        y: event.clientY - elementRect.top
      };
    }

    const onMouseMove = (e: MouseEvent) => {
      if (!this.isDragging || !container) return;

      const containerRect = container.getBoundingClientRect();
      let newX = ((e.clientX - containerRect.left - this.dragOffset.x) / containerRect.width) * 100;
      let newY = ((e.clientY - containerRect.top - this.dragOffset.y) / containerRect.height) * 100;

      // Limitar dentro del contenedor
      newX = Math.max(0, Math.min(90, newX));
      newY = Math.max(0, Math.min(90, newY));

      const index = this.floorElements[this.selectedFloor].findIndex(el => el.id === element.id);
      if (index !== -1) {
        this.floorElements[this.selectedFloor][index].position = { x: newX, y: newY };
        this.emitConfig();
      }
    };

    const onMouseUp = () => {
      this.isDragging = false;
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  }

  getElementStyle(element: BusLayoutElement): any {
    return {
      left: `${element.position.x}%`,
      top: `${element.position.y}%`,
      position: 'absolute',
      cursor: element.type === 'seat' ? 'pointer' : 'grab',
      zIndex: this.selectedElement === element.id ? 10 : 1
    };
  }

  emitConfig() {
    const config: BusLayoutConfig = {
      numFloors: this.numFloors,
      totalSeats: this.totalSeats,
      seatsPerRow: this.seatsPerRow,
      floors: { ...this.floorElements }
    };
    this.configChange.emit(config);
  }

  getSeatColor(seatType?: string): string {
    const type = this.seatTypes.find(t => t.value === seatType);
    return type?.color || '#1976d2';
  }

  getSeatTypeLabel(seatType?: string): string {
    const type = this.seatTypes.find(t => t.value === seatType);
    return type?.label || 'Normal';
  }


  recalculateLastRowSeats(bathroomOnLeft: boolean) {
    const floor = this.selectedFloor;
    const seatsPerFloor = Math.ceil(this.totalSeats / this.numFloors);
    const floorRows = Math.ceil(seatsPerFloor / this.seatsPerRow);
    
    // Guardar tipos de asiento de la última fila antes de eliminar
    const lastRowSeats = this.floorElements[floor].filter(
      el => el.type === 'seat' && el.row === floorRows
    );
    const seatTypesMap: { [key: number]: string } = {};
    lastRowSeats.forEach(seat => {
      if (seat.seatNumber) {
        seatTypesMap[seat.seatNumber] = seat.seatType || 'normal';
      }
    });
    
    // Eliminar asientos de la última fila
    this.floorElements[floor] = this.floorElements[floor].filter(
      el => !(el.type === 'seat' && el.row === floorRows)
    );
    
    // Encontrar el baño de la última fila
    const bathroom = this.floorElements[floor].find(el => el.type === 'bathroom' && el.id.includes('lastrow'));
    if (!bathroom) return;
    
    const seatWidth = 6.5;
    const horizontalSpacing = 7;
    const bathroomWidth = 8;
    const bathroomSpacing = 3;
    
    const totalSeatsWidth = (4 * seatWidth) + (3 * horizontalSpacing);
    const totalWidth = totalSeatsWidth + bathroomWidth + bathroomSpacing;
    const startX = (100 - totalWidth) / 2;
    
    let currentX = startX;
    let seatCounter = this.totalSeats - 3; // Los últimos 4 asientos
    
    if (bathroomOnLeft) {
      // Baño a la izquierda
      bathroom.position.x = currentX;
      currentX += bathroomWidth + bathroomSpacing;
    }
    
    // Colocar los 4 asientos seguidos
    for (let i = 0; i < 4; i++) {
      const seatNumber = seatCounter++;
      if (seatNumber > this.totalSeats) break;
      
      const seat: BusLayoutElement = {
        id: `seat-floor${floor}-row${floorRows}-seat${i + 1}`,
        type: 'seat',
        name: `${seatNumber}`,
        seatType: seatTypesMap[seatNumber] || 'normal', // Mantener tipo si existe
        row: floorRows,
        side: 'center',
        seatNumber: seatNumber,
        position: {
          x: currentX + (i * (seatWidth + horizontalSpacing)),
          y: bathroom.position.y
        }
      };
      this.floorElements[floor].push(seat);
    }
    
    if (!bathroomOnLeft) {
      // Baño a la derecha
      currentX += (4 * seatWidth) + (3 * horizontalSpacing) + bathroomSpacing;
      bathroom.position.x = currentX;
    }
    
    this.emitConfig();
  }
}
