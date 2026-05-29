import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { PatientService } from '../../services/patient.service';
import { DoctorInfo } from '../../models/doctor.model';

interface AdminPatient {
  id: number;
  maskedName: string;
  chronicDiseaseType: string;
  isCritical: boolean;
  doctorId: number | null;
  doctorName: string | null;
}

@Component({
  selector: 'app-admin-patients',
  templateUrl: './admin-patients.component.html',
  styleUrls: ['./admin-patients.component.css'],
})
export class AdminPatientsComponent implements OnInit {
  patients: AdminPatient[] = [];
  doctors: DoctorInfo[] = [];
  isLoading = true;
  searchTerm = '';

  assigningPatientId: number | null = null;
  selectedDoctorId: number | null = null;
  isSaving = false;

  bulkDoctorId: number | null = null;
  isBulkSaving = false;
  bulkProgress = 0;

  constructor(private http: HttpClient, private router: Router, private patientService: PatientService) {}

  ngOnInit(): void {
    this.loadPatients();
    this.patientService.getDoctors().subscribe({
      next: (data) => { this.doctors = data; },
    });
  }

  loadPatients(): void {
    this.isLoading = true;
    this.http.get<AdminPatient[]>('/api/admin/patients').subscribe({
      next: (data) => { this.patients = data; this.isLoading = false; },
      error: () => { this.isLoading = false; },
    });
  }

  openAssign(patientId: number, currentDoctorId: number | null): void {
    this.assigningPatientId = patientId;
    this.selectedDoctorId = currentDoctorId;
  }

  cancelAssign(): void {
    this.assigningPatientId = null;
    this.selectedDoctorId = null;
  }

  saveAssign(): void {
    if (!this.assigningPatientId || !this.selectedDoctorId) return;
    this.isSaving = true;
    this.patientService.assignDoctor(this.assigningPatientId, this.selectedDoctorId).subscribe({
      next: () => {
        this.isSaving = false;
        this.assigningPatientId = null;
        this.selectedDoctorId = null;
        this.loadPatients();
      },
      error: () => { this.isSaving = false; },
    });
  }

  bulkAssign(): void {
    if (!this.bulkDoctorId) return;
    const doctorId = this.bulkDoctorId;
    this.isBulkSaving = true;
    this.bulkProgress = 0;

    const assign = (index: number) => {
      if (index >= this.patients.length) {
        this.isBulkSaving = false;
        this.loadPatients();
        return;
      }
      this.patientService.assignDoctor(this.patients[index].id, doctorId).subscribe({
        next: () => {
          this.bulkProgress = index + 1;
          assign(index + 1);
        },
        error: () => {
          this.bulkProgress = index + 1;
          assign(index + 1);
        }
      });
    };

    assign(0);
  }

  get filtered(): AdminPatient[] {
    if (!this.searchTerm.trim()) return this.patients;
    const t = this.searchTerm.toLowerCase();
    return this.patients.filter(p =>
      p.chronicDiseaseType.toLowerCase().includes(t) ||
      (p.isCritical ? 'kritik' : 'stabil').includes(t)
    );
  }

  get criticalCount(): number { return this.patients.filter(p => p.isCritical).length; }
}
