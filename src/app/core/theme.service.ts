import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
}

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private defaultTheme: ThemeColors = {
    primary: '#1e40af',
    secondary: '#3b82f6',
    accent: '#10b981',
    background: '#f5f7fa',
    surface: '#ffffff'
  };

  private currentTheme$ = new BehaviorSubject<ThemeColors>(this.defaultTheme);
  private hasLocal = typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

  constructor() {
    this.loadTheme();
  }

  getTheme(): Observable<ThemeColors> {
    return this.currentTheme$.asObservable();
  }

  getCurrentTheme(): ThemeColors {
    return this.currentTheme$.value;
  }

  setTheme(theme: Partial<ThemeColors>) {
    const newTheme = { ...this.currentTheme$.value, ...theme };
    this.currentTheme$.next(newTheme);
    this.saveTheme(newTheme);
    this.applyTheme(newTheme);
  }

  private loadTheme() {
    if (this.hasLocal) {
      const saved = localStorage.getItem('user_theme');
      if (saved) {
        try {
          const theme = JSON.parse(saved);
          this.currentTheme$.next(theme);
          this.applyTheme(theme);
        } catch {
          this.applyTheme(this.defaultTheme);
        }
      } else {
        this.applyTheme(this.defaultTheme);
      }
    }
  }

  private saveTheme(theme: ThemeColors) {
    if (this.hasLocal) {
      localStorage.setItem('user_theme', JSON.stringify(theme));
    }
  }

  private applyTheme(theme: ThemeColors) {
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      root.style.setProperty('--primary-color', theme.primary);
      root.style.setProperty('--secondary-color', theme.secondary);
      root.style.setProperty('--accent-color', theme.accent);
      root.style.setProperty('--background-color', theme.background);
      root.style.setProperty('--surface-color', theme.surface);
    }
  }

  resetTheme() {
    this.setTheme(this.defaultTheme);
  }
}

