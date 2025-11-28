import { Component, signal, OnInit } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from './core/auth.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, MatIconModule, MatButtonModule, MatMenuModule, MatDividerModule],
  template: `
    <header class="app-header" *ngIf="showHeader" [class.sidebar-collapsed]="sidebarCollapsed">
      <div class="page-title-section">
        <div class="page-icon-wrapper">
          <mat-icon class="page-icon">{{ currentPageIcon }}</mat-icon>
        </div>
        <div class="page-title-content">
          <h1 class="page-title">{{ currentPageTitle }}</h1>
          <span class="page-subtitle">MoviPass - Sistema de Gestión</span>
        </div>
      </div>
      <div class="header-right">
        <div class="user-info" *ngIf="currentUser">
          <div class="user-details">
            <span class="user-name">{{ getUserName() }}</span>
            <span class="user-role">{{ getRoleLabel(currentUser.role) }}</span>
          </div>
          <button mat-icon-button [matMenuTriggerFor]="userMenu" class="user-menu-btn">
            <div class="user-avatar">{{ getUserInitials() }}</div>
          </button>
        </div>
        <button mat-icon-button [matMenuTriggerFor]="userMenu" class="user-menu-btn" *ngIf="!currentUser">
          <mat-icon>account_circle</mat-icon>
        </button>
        <mat-menu #userMenu="matMenu">
          <div class="menu-user-info" *ngIf="currentUser">
            <div class="menu-user-avatar">{{ getUserInitials() }}</div>
            <div class="menu-user-details">
              <strong>{{ getUserName() }}</strong>
              <span>{{ getRoleLabel(currentUser.role) }}</span>
            </div>
          </div>
          <mat-divider *ngIf="currentUser"></mat-divider>
          <button mat-menu-item (click)="goToProfile()">
            <mat-icon>person</mat-icon>
            <span>Mi Perfil</span>
          </button>
          <button mat-menu-item (click)="logout()">
            <mat-icon>logout</mat-icon>
            <span>Cerrar Sesión</span>
          </button>
        </mat-menu>
      </div>
    </header>
    <main class="app-main">
      <router-outlet></router-outlet>
    </main>
  `,
  styleUrls: ['./app.scss']
})
export class App implements OnInit {
  protected readonly title = signal('movipass-frontend');
  currentPageTitle = 'Dashboard';
  currentPageIcon = 'dashboard';
  showHeader = false;
  currentUser: any = null;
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

  constructor(
    private router: Router,
    private auth: AuthService
  ) {
    this.currentUser = this.auth.getCurrentUser();
    
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        // Solo mostrar el header si estamos en una ruta del dashboard
        this.showHeader = event.url.startsWith('/dashboard');
        
        if (this.showHeader) {
          const pageInfo = this.pageTitles[event.url] || { title: 'Dashboard', icon: 'dashboard' };
          this.currentPageTitle = pageInfo.title;
          this.currentPageIcon = pageInfo.icon;
          this.currentUser = this.auth.getCurrentUser();
        }
      });
    
    // Verificar la ruta inicial
    this.showHeader = this.router.url.startsWith('/dashboard');
    if (this.showHeader) {
      const pageInfo = this.pageTitles[this.router.url] || { title: 'Dashboard', icon: 'dashboard' };
      this.currentPageTitle = pageInfo.title;
      this.currentPageIcon = pageInfo.icon;
    }
  }

  ngOnInit(): void {
    // Verificar estado inicial del sidebar (solo en el navegador)
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      const savedState = localStorage.getItem('sidebar-collapsed');
      this.sidebarCollapsed = savedState === 'true';
      
      // Escuchar cambios en el estado del sidebar
      window.addEventListener('sidebar-toggle', ((e: CustomEvent) => {
        this.sidebarCollapsed = e.detail.collapsed;
      }) as EventListener);
      
      // También escuchar cambios desde localStorage (por si cambia en otra pestaña)
      window.addEventListener('storage', (e) => {
        if (e.key === 'sidebar-collapsed') {
          this.sidebarCollapsed = e.newValue === 'true';
        }
      });
    }
  }

  getUserInitials(): string {
    if (!this.currentUser) return 'U';
    const name = this.currentUser.name || '';
    const lastName = this.currentUser.last_name || '';
    return `${name.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  }

  getUserName(): string {
    if (!this.currentUser) return 'Usuario';
    return `${this.currentUser.name || ''} ${this.currentUser.last_name || ''}`.trim() || 'Usuario';
  }

  getRoleLabel(role: string): string {
    const labels: { [key: string]: string } = {
      'superadmin': 'Super Administrador',
      'admin': 'Administrador',
      'clerk': 'Oficinista',
      'client': 'Cliente',
      'driver': 'Chofer/Ayudante'
    };
    return labels[role] || role;
  }

  goToProfile() {
    this.router.navigate(['/dashboard/profile']);
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
