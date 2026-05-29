import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PatientService } from '../../services/patient.service';
import { ToastService } from '../../services/toast.service';
import { Patient } from '../../models/patient.model';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit {
  patients: Patient[] = [];
  isLoading = false;
  searchTerm = '';

  constructor(
    private patientService: PatientService,
    private toastService: ToastService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadPatients();
  }

  loadPatients(): void {
    this.isLoading = true;
    this.patientService.getPatients().subscribe({
      next: (data) => {
        this.patients = data;
        this.isLoading = false;
      },
      error: (err) => {
        this.toastService.error('Hasta listesi yüklenemedi. Backend bağlantısını kontrol edin.');
        this.isLoading = false;
        console.error(err);
      },
    });
  }

  get filteredPatients(): Patient[] {
    if (!this.searchTerm.trim()) return this.patients;
    const term = this.searchTerm.toLowerCase();
    return this.patients.filter(
      (p) =>
        p.firstName.toLowerCase().includes(term) ||
        p.lastName.toLowerCase().includes(term) ||
        p.chronicDiseaseType.toLowerCase().includes(term)
    );
  }

  get criticalCount(): number {
    return this.patients.filter((p) => p.isCritical).length;
  }

  selectPatient(patient: Patient): void {
    this.patientService.selectPatient(patient);
    this.router.navigate(['/measurement', patient.id]);
  }

  trackById(_index: number, patient: Patient): number {
    return patient.id;
  }
}
