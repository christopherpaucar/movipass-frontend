import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UserService, User } from '../../../core/user.service';
import { AuthService } from '../../../core/auth.service';
import { ThemeService } from '../../../core/theme.service';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule,
    MatCardModule, MatTableModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatButtonModule, MatIconModule, MatDialogModule,
    MatSnackBarModule, MatChipsModule, MatTooltipModule
  ],
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.scss']
})
export class UsersComponent implements OnInit {
  users: User[] = [];
  displayedColumns = ['name', 'role', 'theme', 'actions'];
  dataSource = new MatTableDataSource<User>([]);
  showUserDialog = false;
  showThemeDialog = false;
  editingUser: User | null = null;
  themeUser: User | null = null;
  userForm: FormGroup;
  themeForm: FormGroup;

  constructor(
    private userService: UserService,
    private authService: AuthService,
    private themeService: ThemeService,
    private fb: FormBuilder,
    private snackBar: MatSnackBar
  ) {
    this.userForm = this.fb.group({
      dni: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(10)]],
      name: ['', Validators.required],
      last_name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      role: ['admin', Validators.required]
    });

    this.themeForm = this.fb.group({
      primary: ['#1e40af'],
      secondary: ['#3b82f6'],
      accent: ['#10b981']
    });
  }

  ngOnInit() {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser || currentUser.role !== 'superadmin') {
      this.snackBar.open('Solo el SuperAdmin puede acceder a esta página', 'Cerrar', { duration: 3000 });
      return;
    }
    this.loadUsers();
  }

  loadUsers() {
    this.users = this.userService.getAllUsers();
    this.dataSource.data = this.users;
  }

  getRoleLabel(role: string): string {
    const labels: { [key: string]: string } = {
      'superadmin': 'Super Administrador',
      'admin': 'Usuario de Cooperativa',
      'clerk': 'Oficinista',
      'client': 'Cliente',
      'driver': 'Chofer/Ayudante'
    };
    return labels[role] || role;
  }

  openCreateDialog() {
    this.editingUser = null;
    this.userForm.reset({ role: 'admin' });
    this.showUserDialog = true;
  }

  editUser(user: User) {
    this.editingUser = user;
    this.userForm.patchValue({
      dni: user.dni,
      name: user.name,
      last_name: user.last_name,
      email: user.email,
      role: user.role
    });
    this.showUserDialog = true;
  }

  saveUser() {
    if (this.userForm.invalid) return;

    const formValue = this.userForm.value;
    if (this.editingUser) {
      this.userService.updateUser(this.editingUser.id, formValue);
      this.snackBar.open('Usuario actualizado', 'Cerrar', { duration: 3000 });
    } else {
      this.userService.createUser({
        ...formValue,
        theme: {
          primary: '#1e40af',
          secondary: '#3b82f6',
          accent: '#10b981'
        }
      });
      this.snackBar.open('Usuario creado exitosamente', 'Cerrar', { duration: 3000 });
    }
    this.closeUserDialog();
    this.loadUsers();
  }

  customizeTheme(user: User) {
    this.themeUser = user;
    if (user.theme) {
      this.themeForm.patchValue(user.theme);
    }
    this.showThemeDialog = true;
  }

  saveTheme() {
    if (this.themeUser) {
      const theme = this.themeForm.value;
      this.userService.updateUser(this.themeUser.id, { theme });
      
      // Si es el usuario actual, aplicar tema inmediatamente
      const current = this.authService.getCurrentUser();
      if (current && current.id === this.themeUser.id) {
        this.themeService.setTheme({
          primary: theme.primary,
          secondary: theme.secondary,
          accent: theme.accent,
          background: '#f5f7fa',
          surface: '#ffffff'
        });
      }
      
      this.snackBar.open('Colores personalizados guardados', 'Cerrar', { duration: 3000 });
      this.closeThemeDialog();
      this.loadUsers();
    }
  }

  deleteUser(id: string) {
    if (confirm('¿Está seguro de eliminar este usuario?')) {
      this.userService.deleteUser(id);
      this.snackBar.open('Usuario eliminado', 'Cerrar', { duration: 3000 });
      this.loadUsers();
    }
  }

  closeUserDialog() {
    this.showUserDialog = false;
    this.editingUser = null;
    this.userForm.reset();
  }

  closeThemeDialog() {
    this.showThemeDialog = false;
    this.themeUser = null;
  }
}

