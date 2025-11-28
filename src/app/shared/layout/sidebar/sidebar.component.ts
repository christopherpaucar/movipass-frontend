import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../../core/auth.service';
import { filter } from 'rxjs/operators';

interface MenuItem {
  title: string;
  icon: string;
  route: string;
  children?: MenuItem[];
  roles?: string[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, MatIconModule, MatButtonModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent implements OnInit {
  @Output() collapsedChange = new EventEmitter<boolean>();
  collapsed = false;
  currentRoute = '';

  menuItems: MenuItem[] = [
    { title: 'Dashboard', icon: 'dashboard', route: '/dashboard' },
    // Solo Admin y SuperAdmin
    { title: 'Cooperativas', icon: 'business', route: '/dashboard/cooperatives', roles: ['admin', 'superadmin'] },
    { title: 'Buses', icon: 'directions_bus', route: '/dashboard/buses', roles: ['admin', 'superadmin'] },
    { title: 'Frecuencias', icon: 'schedule', route: '/dashboard/frequencies', roles: ['admin', 'superadmin'] },
    { title: 'Hoja de Ruta', icon: 'route', route: '/dashboard/route-sheet', roles: ['admin', 'superadmin'] },
    // Oficinista, Admin y SuperAdmin
    { title: 'Venta de Boletos', icon: 'confirmation_number', route: '/dashboard/ticket-sales', roles: ['clerk', 'admin', 'superadmin'] },
    // Solo SuperAdmin
    { title: 'Usuarios', icon: 'people', route: '/dashboard/users', roles: ['superadmin'] },
    // Todos los roles autenticados
    { title: 'Configuración', icon: 'settings', route: '/dashboard/settings' },
  ];

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit() {
    // Verificar el estado guardado del sidebar
    const savedState = localStorage.getItem('sidebar-collapsed');
    if (savedState === 'true') {
      this.collapsed = true;
    }
    this.collapsedChange.emit(this.collapsed);
    
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.currentRoute = event.url;
      });
  }

  toggleCollapse() {
    this.collapsed = !this.collapsed;
    localStorage.setItem('sidebar-collapsed', this.collapsed.toString());
    this.collapsedChange.emit(this.collapsed);
    // Disparar evento personalizado para que app.ts lo escuche
    window.dispatchEvent(new CustomEvent('sidebar-toggle', { detail: { collapsed: this.collapsed } }));
  }

  getVisibleMenuItems(): MenuItem[] {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return this.menuItems;
    
    return this.menuItems.filter(item => {
      if (!item.roles) return true;
      return item.roles.includes(currentUser.role);
    });
  }
}

