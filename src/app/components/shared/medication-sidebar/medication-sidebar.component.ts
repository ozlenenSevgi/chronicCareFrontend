import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { MedicationService } from '../../../services/medication.service';
import { Medication } from '../../../models/medication.model';

@Component({
  selector: 'app-medication-sidebar',
  templateUrl: './medication-sidebar.component.html',
  styleUrls: ['./medication-sidebar.component.css'],
})
export class MedicationSidebarComponent implements OnChanges {
  @Input() patientId!: number;

  medications: Medication[] = [];
  isLoading = false;

  constructor(private medService: MedicationService) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['patientId']?.currentValue) {
      this.load();
    }
  }

  load(): void {
    this.isLoading = true;
    this.medService.getByPatient(this.patientId).subscribe({
      next: (data) => { this.medications = data; this.isLoading = false; },
      error: () => { this.isLoading = false; }
    });
  }

  toggle(med: Medication): void {
    const prev = med.isTaken;
    med.isTaken = !prev;
    this.medService.markTaken(med.id, med.isTaken).subscribe({
      next: (updated) => {
        const idx = this.medications.findIndex(m => m.id === med.id);
        if (idx > -1) this.medications[idx] = { ...this.medications[idx], ...updated };
      },
      error: () => { med.isTaken = prev; }
    });
  }

  get takenCount(): number { return this.medications.filter(m => m.isTaken).length; }
  get total(): number { return this.medications.length; }
}
