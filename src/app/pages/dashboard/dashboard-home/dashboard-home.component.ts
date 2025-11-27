import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MockDataService } from '../../../core/mock-data.service';

interface StatCard {
  title: string;
  value: string | number;
  icon: string;
  color: string;
  change?: string;
  trend?: 'up' | 'down';
}

@Component({
  selector: 'app-dashboard-home',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule],
  templateUrl: './dashboard-home.component.html',
  styleUrls: ['./dashboard-home.component.scss']
})
export class DashboardHomeComponent implements OnInit {
  stats: StatCard[] = [];
  recentActivities: any[] = [];

  constructor(private mock: MockDataService) {}

  ngOnInit() {
    this.loadStats();
    this.loadRecentActivities();
  }

  loadStats() {
    const cooperatives = this.mock.listCooperatives();
    const buses = this.mock.listBuses();
    const frequencies = this.mock.listFrequencies();

    this.stats = [
      {
        title: 'Cooperativas',
        value: cooperatives.length,
        icon: 'business',
        color: '#3b82f6',
        change: '+2 este mes',
        trend: 'up'
      },
      {
        title: 'Buses Activos',
        value: buses.length,
        icon: 'directions_bus',
        color: '#10b981',
        change: '+5 este mes',
        trend: 'up'
      },
      {
        title: 'Frecuencias',
        value: frequencies.length,
        icon: 'schedule',
        color: '#f59e0b',
        change: '+12 esta semana',
        trend: 'up'
      },
      {
        title: 'Tickets Vendidos',
        value: '1,234',
        icon: 'confirmation_number',
        color: '#8b5cf6',
        change: '+15% vs mes anterior',
        trend: 'up'
      }
    ];
  }

  loadRecentActivities() {
    this.recentActivities = [
      { icon: 'directions_bus', text: 'Nuevo bus registrado: P-1234', time: 'Hace 2 horas' },
      { icon: 'schedule', text: 'Frecuencia creada: Ambato - Quito', time: 'Hace 5 horas' },
      { icon: 'confirmation_number', text: 'Venta de 3 boletos realizada', time: 'Hace 1 día' },
      { icon: 'business', text: 'Cooperativa actualizada', time: 'Hace 2 días' },
    ];
  }
}

