import { Injectable } from '@angular/core';

export interface Cooperative { id: string; name: string; logo?: string; colors?: { primary?: string; accent?: string } }
export interface Bus { id: string; cooperativeId: string; plate: string; model?: string; seatsLayout?: any }
export interface Frequency { id: string; cooperativeId: string; origin: string; destination: string; time: string; stops?: string[] }

const LS_KEY = 'movipass_mock';

@Injectable({ providedIn: 'root' })
export class MockDataService {
  private state = { cooperatives: [] as Cooperative[], buses: [] as Bus[], frequencies: [] as Frequency[] };

  private hasLocal = typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

  constructor() {
    const raw = this.hasLocal ? localStorage.getItem(LS_KEY) : null;
    if (raw) {
      try { this.state = JSON.parse(raw); } catch { this.seed(); }
    } else {
      this.seed();
    }
  }

  private seed() {
    // small seed data
    this.state.cooperatives = [
      { id: 'coop-1', name: 'Flota Ambato', colors: { primary: '#1976d2', accent: '#ff4081' } },
      { id: 'coop-2', name: 'TransEcuador', colors: { primary: '#388e3c', accent: '#ff9800' } },
    ];

    this.state.buses = Array.from({ length: 8 }).map((_, i) => ({ id: `bus-${i+1}`, cooperativeId: 'coop-1', plate: `P-${1000+i}`, model: 'Comil', seatsLayout: null }));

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
