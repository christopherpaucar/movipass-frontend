import { Injectable } from '@angular/core';
import { BusLayoutConfig, BusLayoutElement } from '../shared/bus-layout-editor/bus-layout-editor.component';

export interface Cooperative { id: string; name: string; logo?: string; colors?: { primary?: string; accent?: string } }
export interface Bus { id: string; cooperativeId: string; plate: string; model?: string; seatsLayout?: any; bus_layout?: any; capacity?: number; bus_type?: 'single_floor' | 'double_floor' }
export interface Frequency { id: string; cooperativeId: string; origin: string; destination: string; time: string; stops?: string[] }

const LS_KEY = 'movipass_mock';

@Injectable({ providedIn: 'root' })
export class MockDataService {
  private state = { cooperatives: [] as Cooperative[], buses: [] as Bus[], frequencies: [] as Frequency[] };

  private hasLocal = typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

  constructor() {
    const raw = this.hasLocal ? localStorage.getItem(LS_KEY) : null;
    if (raw) {
      try { 
        this.state = JSON.parse(raw);
        // Asegurar que el bus de dos pisos siempre exista
        this.ensureTwoFloorBus();
      } catch { 
        this.seed(); 
      }
    } else {
      this.seed();
    }
  }

  private ensureTwoFloorBus() {
    // Verificar si ya existe un bus de dos pisos con layout
    const hasTwoFloorBus = this.state.buses.some(b => 
      b.bus_type === 'double_floor' && b.bus_layout
    );
    
    if (!hasTwoFloorBus) {
      // Crear el bus de dos pisos si no existe
      const twoFloorBusLayout = this.createDefaultTwoFloorBusLayout();
      const twoFloorBus: Bus = {
        id: 'bus-two-floor-1',
        cooperativeId: 'coop-1',
        plate: 'P-2000',
        model: 'Mercedes-Benz',
        seatsLayout: null,
        bus_layout: twoFloorBusLayout,
        capacity: 60,
        bus_type: 'double_floor'
      };
      
      this.state.buses.push(twoFloorBus);
      this.persist();
    }
  }

  private createDefaultTwoFloorBusLayout(): BusLayoutConfig {
    const totalSeats = 60;
    const seatsPerRow = 4;
    const floors: { [floor: number]: BusLayoutElement[] } = {};
    
    // Primer piso: 44 asientos máximo
    const floor1Seats = 44;
    const floor1Rows = Math.ceil(floor1Seats / seatsPerRow);
    const availableHeight = 88;
    const rowSpacing = floor1Rows > 1 ? availableHeight / (floor1Rows + 1) : availableHeight / 2;
    const startY = 3;
    
    const floor1Elements: BusLayoutElement[] = [];
    let seatCounter = 1;
    
    // Generar asientos del primer piso
    for (let row = 1; row <= floor1Rows; row++) {
      const rowY = startY + ((row - 1) * rowSpacing);
      const seatWidth = 6.5;
      const horizontalSpacing = 7;
      const leftSideCenter = 22.5;
      const rightSideCenter = 77.5;
      const seatsLeft = Math.floor(seatsPerRow / 2);
      const seatsRight = Math.ceil(seatsPerRow / 2);
      
      // Reservar espacio para escaleras en la fila 3 (asientos 11, 12, 15, 16)
      const isStairsRow = row === 3;
      
      if (isStairsRow) {
        // Agregar escaleras en el centro
        floor1Elements.push({
          id: 'stairs-floor1-row3',
          type: 'stairs',
          name: 'Escaleras',
          position: { x: 45, y: rowY },
          row: row,
          side: 'center'
        });
      }
      
      // Asientos lado izquierdo
      for (let i = 0; i < seatsLeft && seatCounter <= floor1Seats; i++) {
        // Saltar asientos 11, 12 si estamos en la fila 3
        if (isStairsRow && (seatCounter === 11 || seatCounter === 12)) {
          seatCounter++;
          continue;
        }
        
        const totalLeftWidth = (seatsLeft * seatWidth) + ((seatsLeft - 1) * horizontalSpacing);
        const leftStartX = leftSideCenter - (totalLeftWidth / 2);
        
        floor1Elements.push({
          id: `seat-floor1-row${row}-left-${i + 1}`,
          type: 'seat',
          name: `${seatCounter}`,
          seatType: seatCounter <= 8 ? 'vip' : 'normal',
          row: row,
          side: 'left',
          seatNumber: seatCounter++,
          position: {
            x: leftStartX + (i * (seatWidth + horizontalSpacing)),
            y: rowY
          }
        });
      }
      
      // Asientos lado derecho
      for (let i = 0; i < seatsRight && seatCounter <= floor1Seats; i++) {
        // Saltar asientos 15, 16 si estamos en la fila 3
        if (isStairsRow && (seatCounter === 15 || seatCounter === 16)) {
          seatCounter++;
          continue;
        }
        
        const totalRightWidth = (seatsRight * seatWidth) + ((seatsRight - 1) * horizontalSpacing);
        const rightStartX = rightSideCenter - (totalRightWidth / 2);
        
        floor1Elements.push({
          id: `seat-floor1-row${row}-right-${i + 1}`,
          type: 'seat',
          name: `${seatCounter}`,
          seatType: seatCounter <= 8 ? 'vip' : 'normal',
          row: row,
          side: 'right',
          seatNumber: seatCounter++,
          position: {
            x: rightStartX + (i * (seatWidth + horizontalSpacing)),
            y: rowY
          }
        });
      }
    }
    
    // Agregar baño en la última fila del primer piso
    const lastRowY = startY + ((floor1Rows - 1) * rowSpacing);
    floor1Elements.push({
      id: 'bathroom-floor1-lastrow',
      type: 'bathroom',
      name: 'Baño',
      position: { x: 5, y: lastRowY },
      row: floor1Rows,
      side: 'left'
    });
    
    floors[1] = floor1Elements;
    
    // Segundo piso: asientos restantes (60 - 44 = 16 asientos)
    const floor2Seats = totalSeats - floor1Seats;
    const floor2Rows = Math.ceil(floor2Seats / seatsPerRow);
    const floor2RowSpacing = floor2Rows > 1 ? availableHeight / (floor2Rows + 1) : availableHeight / 2;
    
    const floor2Elements: BusLayoutElement[] = [];
    seatCounter = floor1Seats + 1; // Continuar desde el asiento 45
    
    for (let row = 1; row <= floor2Rows; row++) {
      const rowY = startY + ((row - 1) * floor2RowSpacing);
      const seatWidth = 6.5;
      const horizontalSpacing = 7;
      const leftSideCenter = 22.5;
      const rightSideCenter = 77.5;
      const seatsLeft = Math.floor(seatsPerRow / 2);
      const seatsRight = Math.ceil(seatsPerRow / 2);
      
      // Asientos lado izquierdo
      for (let i = 0; i < seatsLeft && seatCounter <= totalSeats; i++) {
        const totalLeftWidth = (seatsLeft * seatWidth) + ((seatsLeft - 1) * horizontalSpacing);
        const leftStartX = leftSideCenter - (totalLeftWidth / 2);
        
        floor2Elements.push({
          id: `seat-floor2-row${row}-left-${i + 1}`,
          type: 'seat',
          name: `${seatCounter}`,
          seatType: 'normal',
          row: row,
          side: 'left',
          seatNumber: seatCounter++,
          position: {
            x: leftStartX + (i * (seatWidth + horizontalSpacing)),
            y: rowY
          }
        });
      }
      
      // Asientos lado derecho
      for (let i = 0; i < seatsRight && seatCounter <= totalSeats; i++) {
        const totalRightWidth = (seatsRight * seatWidth) + ((seatsRight - 1) * horizontalSpacing);
        const rightStartX = rightSideCenter - (totalRightWidth / 2);
        
        floor2Elements.push({
          id: `seat-floor2-row${row}-right-${i + 1}`,
          type: 'seat',
          name: `${seatCounter}`,
          seatType: 'normal',
          row: row,
          side: 'right',
          seatNumber: seatCounter++,
          position: {
            x: rightStartX + (i * (seatWidth + horizontalSpacing)),
            y: rowY
          }
        });
      }
    }
    
    // Agregar baño en la última fila del segundo piso
    const floor2LastRowY = startY + ((floor2Rows - 1) * floor2RowSpacing);
    floor2Elements.push({
      id: 'bathroom-floor2-lastrow',
      type: 'bathroom',
      name: 'Baño',
      position: { x: 5, y: floor2LastRowY },
      row: floor2Rows,
      side: 'left'
    });
    
    floors[2] = floor2Elements;
    
    return {
      numFloors: 2,
      totalSeats: totalSeats,
      seatsPerRow: seatsPerRow,
      floors: floors
    };
  }

  private seed() {
    // small seed data
    this.state.cooperatives = [
      { id: 'coop-1', name: 'Flota Ambato', colors: { primary: '#1976d2', accent: '#ff4081' } },
      { id: 'coop-2', name: 'TransEcuador', colors: { primary: '#388e3c', accent: '#ff9800' } },
    ];

    // Crear buses con layouts
    const defaultBuses = Array.from({ length: 7 }).map((_, i) => ({ 
      id: `bus-${i+1}`, 
      cooperativeId: 'coop-1', 
      plate: `P-${1000+i}`, 
      model: 'Comil', 
      seatsLayout: null,
      capacity: 44,
      bus_type: 'single_floor' as const
    }));
    
    // Agregar un bus de dos pisos con layout completo
    const twoFloorBusLayout = this.createDefaultTwoFloorBusLayout();
    const twoFloorBus: Bus = {
      id: 'bus-two-floor-1',
      cooperativeId: 'coop-1',
      plate: 'P-2000',
      model: 'Mercedes-Benz',
      seatsLayout: null,
      bus_layout: twoFloorBusLayout,
      capacity: 60,
      bus_type: 'double_floor'
    };
    
    this.state.buses = [...defaultBuses, twoFloorBus];

    this.state.frequencies = [
      { id: 'freq-1', cooperativeId: 'coop-1', origin: 'Ambato', destination: 'Quito', time: '06:00' },
      { id: 'freq-2', cooperativeId: 'coop-1', origin: 'Ambato', destination: 'Quito', time: '09:00' },
      { id: 'freq-3', cooperativeId: 'coop-2', origin: 'Ambato', destination: 'Loja', time: '07:30' },
    ];

    this.persist();
  }

  private persist() { if (this.hasLocal) localStorage.setItem(LS_KEY, JSON.stringify(this.state)); }

  // cooperatives
  listCooperatives() { return [...this.state.cooperatives]; }
  addCooperative(c: Cooperative) { this.state.cooperatives.push(c); this.persist(); }
  updateCooperative(id: string, patch: Partial<Cooperative>) { this.state.cooperatives = this.state.cooperatives.map(c => c.id === id ? { ...c, ...patch } : c); this.persist(); }
  removeCooperative(id: string) { this.state.cooperatives = this.state.cooperatives.filter(c => c.id !== id); this.persist(); }

  // buses
  listBuses(cooperativeId?: string) { return cooperativeId ? this.state.buses.filter(b => b.cooperativeId === cooperativeId) : [...this.state.buses]; }
  addBus(bus: Bus) { this.state.buses.push(bus); this.persist(); }
  updateBus(id: string, patch: Partial<Bus>) { this.state.buses = this.state.buses.map(b => b.id === id ? { ...b, ...patch } : b); this.persist(); }
  removeBus(id: string) { this.state.buses = this.state.buses.filter(b => b.id !== id); this.persist(); }

  // frequencies
  listFrequencies(cooperativeId?: string) { return cooperativeId ? this.state.frequencies.filter(f => f.cooperativeId === cooperativeId) : [...this.state.frequencies]; }
  addFrequency(f: Frequency) { this.state.frequencies.push(f); this.persist(); }
  updateFrequency(id: string, patch: Partial<Frequency>) { this.state.frequencies = this.state.frequencies.map(f => f.id === id ? { ...f, ...patch } : f); this.persist(); }
  removeFrequency(id: string) { this.state.frequencies = this.state.frequencies.filter(f => f.id !== id); this.persist(); }
}
