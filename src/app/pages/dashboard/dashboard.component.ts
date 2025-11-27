import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { SidebarComponent } from '../../shared/layout/sidebar/sidebar.component';
import { HeaderComponent } from '../../shared/layout/header/header.component';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, SidebarComponent, HeaderComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  currentPageTitle = 'Dashboard';
  sidebarOpen = false;

  private pageTitles: { [key: string]: string } = {
    '/dashboard': 'Dashboard',
    '/dashboard/cooperatives': 'Cooperativas',
    '/dashboard/buses': 'Buses',
    '/dashboard/frequencies': 'Frecuencias',
    '/dashboard/route-sheet': 'Hoja de Ruta',
    '/dashboard/ticket-sales': 'Venta de Boletos',
    '/dashboard/users': 'Gestión de Usuarios',
    '/dashboard/settings': 'Configuración',
  };

  constructor(private router: Router) {}

  ngOnInit() {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.currentPageTitle = this.pageTitles[event.url] || 'Dashboard';
      });
  }

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }
}
