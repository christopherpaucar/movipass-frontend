import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-container">
      <div class="card">
        <h2>Iniciar sesión</h2>
        <form (ngSubmit)="onSubmit()">
          <input placeholder="Email" [(ngModel)]="email" name="email" required />
          <input placeholder="Contraseña" [(ngModel)]="password" name="password" type="password" required />
          <button type="submit">Ingresar</button>
        </form>
      </div>
    </div>
  `,
  styles: [
    `
      .login-container { display:flex; justify-content:center; align-items:center; height:70vh }
      .card { width:360px; padding:18px; border-radius:8px; background:#fff; box-shadow:0 6px 18px rgba(0,0,0,0.06) }
      h2 { margin:0 0 12px 0 }
      input { display:block; width:100%; padding:10px 12px; margin:8px 0; border:1px solid #ddd; border-radius:4px }
      button { margin-top:8px; width:100%; padding:10px; background:#1976d2; color:#fff; border:none; border-radius:4px }
    `,
  ],
})
export class LoginComponent {
  email = '';
  password = '';

  constructor(private auth: AuthService, private router: Router) {}

  onSubmit() {
    // Simular login sin backend - solo para desarrollo visual
    if (this.email && this.password) {
      // Simular token en localStorage
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem('movipass_token', 'mock_token_' + Date.now());
      }
      this.router.navigate(['/dashboard']);
    } else {
      alert('Por favor ingrese email y contraseña');
    }
  }
}
