import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../../core/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule, MatMenuModule, MatDividerModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent {
  @Input() pageTitle = 'Dashboard';
  @Input() pageIcon = 'dashboard';
  @Input() showMenuToggle = false;
  @Output() toggleSidebar = new EventEmitter<void>();

  currentUser: any = null;

  constructor(
    private auth: AuthService,
    private router: Router
  ) {
    this.currentUser = this.auth.getCurrentUser();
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

