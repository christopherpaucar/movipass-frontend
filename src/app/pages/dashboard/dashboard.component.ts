import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="dashboard-shell">
      <aside class="sidebar">
        <nav>
          <a routerLink="/dashboard/cooperatives">Cooperativas</a>
          <a routerLink="/dashboard/routes">Rutas</a>
          <a routerLink="/dashboard/buses">Buses</a>
        </nav>
      </aside>
      <main class="main">
        <header class="toolbar">MoviPass - Admin</header>
        <div class="content"><router-outlet></router-outlet></div>
      </main>
    </div>
  `,
  styles: [
    `
      .fill { height: 100vh }
      .content { padding: 16px }
    `,
  ],
})
export class DashboardComponent {}
