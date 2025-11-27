import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatTabsModule, MatSnackBarModule
  ],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss']
})
export class SettingsComponent implements OnInit {
  generalForm: FormGroup;
  appearanceForm: FormGroup;
  socialForm: FormGroup;
  supportForm: FormGroup;
  logoPreview: string | null = null;

  constructor(
    private fb: FormBuilder,
    private snackBar: MatSnackBar
  ) {
    this.generalForm = this.fb.group({
      name: ['Flota Ambato', Validators.required],
      address: ['Av. Principal 123'],
      phone: ['0999999999'],
      email: ['info@flotaambato.com']
    });

    this.appearanceForm = this.fb.group({
      primaryColor: ['#1976d2'],
      accentColor: ['#ff4081']
    });

    this.socialForm = this.fb.group({
      facebook: [''],
      instagram: [''],
      twitter: [''],
      whatsapp: ['']
    });

    this.supportForm = this.fb.group({
      supportEmail: ['soporte@flotaambato.com'],
      supportPhone: ['0999999999'],
      supportHours: ['Lun-Vie 8:00-18:00']
    });
  }

  ngOnInit() {
    // Cargar datos guardados del localStorage si existen
    this.loadSettings();
  }

  loadSettings() {
    const saved = localStorage.getItem('app_settings');
    if (saved) {
      const settings = JSON.parse(saved);
      this.generalForm.patchValue(settings.general || {});
      this.appearanceForm.patchValue(settings.appearance || {});
      this.socialForm.patchValue(settings.social || {});
      this.supportForm.patchValue(settings.support || {});
    }
  }

  saveGeneral() {
    const settings = JSON.parse(localStorage.getItem('app_settings') || '{}');
    settings.general = this.generalForm.value;
    localStorage.setItem('app_settings', JSON.stringify(settings));
    this.snackBar.open('Configuración guardada', 'Cerrar', { duration: 3000 });
  }

  saveAppearance() {
    const settings = JSON.parse(localStorage.getItem('app_settings') || '{}');
    settings.appearance = this.appearanceForm.value;
    if (this.logoPreview) {
      settings.logo = this.logoPreview;
    }
    localStorage.setItem('app_settings', JSON.stringify(settings));
    this.snackBar.open('Apariencia guardada', 'Cerrar', { duration: 3000 });
  }

  saveSocial() {
    const settings = JSON.parse(localStorage.getItem('app_settings') || '{}');
    settings.social = this.socialForm.value;
    localStorage.setItem('app_settings', JSON.stringify(settings));
    this.snackBar.open('Redes sociales guardadas', 'Cerrar', { duration: 3000 });
  }

  saveSupport() {
    const settings = JSON.parse(localStorage.getItem('app_settings') || '{}');
    settings.support = this.supportForm.value;
    localStorage.setItem('app_settings', JSON.stringify(settings));
    this.snackBar.open('Información de soporte guardada', 'Cerrar', { duration: 3000 });
  }

  onLogoSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.logoPreview = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }
}

