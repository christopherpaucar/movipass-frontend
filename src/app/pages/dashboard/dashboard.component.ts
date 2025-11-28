import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { SidebarComponent } from '../../shared/layout/sidebar/sidebar.component';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, SidebarComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  currentPageTitle = 'Dashboard';
  currentPageIcon = 'dashboard';
  sidebarOpen = false;
  sidebarCollapsed = false;

  private pageTitles: { [key: string]: { title: string; icon: string } } = {
    '/dashboard': { title: 'Dashboard', icon: 'dashboard' },
    '/dashboard/cooperatives': { title: 'Cooperativas', icon: 'business' },
    '/dashboard/buses': { title: 'Buses', icon: 'directions_bus' },
    '/dashboard/frequencies': { title: 'Frecuencias', icon: 'schedule' },
    '/dashboard/route-sheet': { title: 'Hoja de Ruta', icon: 'route' },
    '/dashboard/ticket-sales': { title: 'Venta de Boletos', icon: 'confirmation_number' },
    '/dashboard/users': { title: 'Gestión de Usuarios', icon: 'people' },
    '/dashboard/settings': { title: 'Configuración', icon: 'settings' },
  };

  constructor(private router: Router) {}

  ngOnInit() {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        const pageInfo = this.pageTitles[event.url] || { title: 'Dashboard', icon: 'dashboard' };
        this.currentPageTitle = pageInfo.title;
        this.currentPageIcon = pageInfo.icon;
      });
    
    // Verificar estado inicial del sidebar
    const savedState = localStorage.getItem('sidebar-collapsed');
    this.sidebarCollapsed = savedState === 'true';
  }

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }
}
