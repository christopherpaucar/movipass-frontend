import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MockDataService, Cooperative } from '../../../core/mock-data.service';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-cooperatives',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule,
    MatTableModule, MatCardModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatDialogModule, MatSnackBarModule
  ],
  templateUrl: './cooperatives.component.html',
  styleUrls: ['./cooperatives.component.scss']
})
export class CooperativesComponent implements OnInit {
  cooperatives: any[] = [];
  displayedColumns = ['name', 'actions'];
  dataSource = new MatTableDataSource<any>([]);
  showDialog = false;
  editingCoop: Cooperative | null = null;
  coopForm: FormGroup;

  constructor(
    private mock: MockDataService,
    private fb: FormBuilder,
    private snackBar: MatSnackBar
  ) {
    this.coopForm = this.fb.group({
      name: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.load();
  }

  load() {
    this.cooperatives = this.mock.listCooperatives();
    this.dataSource.data = this.cooperatives;
  }

  openAddDialog() {
    this.editingCoop = null;
    this.coopForm.reset();
    this.showDialog = true;
  }

  edit(coop: Cooperative) {
    this.editingCoop = coop;
    this.coopForm.patchValue({ name: coop.name });
    this.showDialog = true;
  }

  save() {
    if (this.coopForm.invalid) return;

    const formValue = this.coopForm.value;
    if (this.editingCoop) {
      this.mock.updateCooperative(this.editingCoop.id, formValue);
      this.snackBar.open('Cooperativa actualizada', 'Cerrar', { duration: 3000 });
    } else {
      this.mock.addCooperative({
        id: `coop-${Date.now()}`,
        name: formValue.name,
        colors: { primary: '#1976d2', accent: '#ff4081' }
      });
      this.snackBar.open('Cooperativa creada', 'Cerrar', { duration: 3000 });
    }
    this.closeDialog();
    this.load();
  }

  delete(id: string) {
    if (confirm('¿Está seguro de eliminar esta cooperativa?')) {
      this.mock.removeCooperative(id);
      this.snackBar.open('Cooperativa eliminada', 'Cerrar', { duration: 3000 });
      this.load();
    }
  }

  closeDialog() {
    this.showDialog = false;
    this.editingCoop = null;
    this.coopForm.reset();
  }
}
