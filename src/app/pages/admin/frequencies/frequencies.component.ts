import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { MockDataService } from '../../../core/mock-data.service';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-frequencies',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule,
    MatCardModule, MatTableModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatChipsModule, MatSelectModule,
    MatCheckboxModule, MatSnackBarModule
  ],
  templateUrl: './frequencies.component.html',
  styleUrls: ['./frequencies.component.scss']
})
export class FrequenciesComponent implements OnInit {
  frequencies: any[] = [];
  displayedColumns = ['origin', 'destination', 'stops', 'time', 'actions'];
  dataSource = new MatTableDataSource<any>([]);
  showForm = false;
  editingFreq: any = null;
  freqForm: FormGroup;

  constructor(
    private mock: MockDataService,
    private fb: FormBuilder,
    private snackBar: MatSnackBar
  ) {
    this.freqForm = this.fb.group({
      origin: ['', Validators.required],
      destination: ['', Validators.required],
      time: ['', Validators.required],
      hasStops: [false],
      stops: this.fb.array([])
    });
  }

  get stopsArray() {
    return this.freqForm.get('stops') as FormArray;
  }

  ngOnInit(): void {
    this.load();
  }

  load() {
    this.frequencies = this.mock.listFrequencies();
    this.dataSource.data = this.frequencies;
  }

  openAddForm() {
    this.editingFreq = null;
    this.freqForm.reset();
    this.stopsArray.clear();
    this.showForm = true;
  }

  edit(freq: any) {
    this.editingFreq = freq;
    this.freqForm.patchValue({
      origin: freq.origin,
      destination: freq.destination,
      time: freq.time,
      hasStops: freq.stops && freq.stops.length > 0
    });
    this.stopsArray.clear();
    if (freq.stops) {
      freq.stops.forEach((stop: string) => {
        this.stopsArray.push(this.fb.control(stop));
      });
    }
    this.showForm = true;
  }

  addStop() {
    this.stopsArray.push(this.fb.control(''));
  }

  removeStop(index: number) {
    this.stopsArray.removeAt(index);
  }

  save() {
    if (this.freqForm.invalid) return;

    const formValue = this.freqForm.value;
    const stops = formValue.hasStops ? formValue.stops.filter((s: string) => s.trim()) : [];

    const freqData = {
      id: this.editingFreq?.id || `freq-${Date.now()}`,
      cooperativeId: 'coop-1',
      origin: formValue.origin,
      destination: formValue.destination,
      time: formValue.time,
      stops: stops
    };

    if (this.editingFreq) {
      this.mock.updateFrequency(this.editingFreq.id, freqData);
      this.snackBar.open('Frecuencia actualizada', 'Cerrar', { duration: 3000 });
    } else {
      this.mock.addFrequency(freqData);
      this.snackBar.open('Frecuencia creada', 'Cerrar', { duration: 3000 });
    }

    this.cancelForm();
    this.load();
  }

  delete(id: string) {
    if (confirm('¿Está seguro de eliminar esta frecuencia?')) {
      this.mock.removeFrequency(id);
      this.snackBar.open('Frecuencia eliminada', 'Cerrar', { duration: 3000 });
      this.load();
    }
  }

  cancelForm() {
    this.showForm = false;
    this.editingFreq = null;
    this.freqForm.reset();
    this.stopsArray.clear();
  }
}
