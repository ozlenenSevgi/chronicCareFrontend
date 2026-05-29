import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Patient, CreatePatientDto } from '../models/patient.model';
import { DoctorInfo } from '../models/doctor.model';

@Injectable({
  providedIn: 'root',
})
export class PatientService {
  private readonly apiUrl = '/api/Patient';

  private selectedPatientSubject = new BehaviorSubject<Patient | null>(null);
  selectedPatient$ = this.selectedPatientSubject.asObservable();

  constructor(private http: HttpClient) {}

  getPatients(): Observable<Patient[]> {
    return this.http.get<Patient[]>(this.apiUrl);
  }

  getPatientById(id: number): Observable<Patient> {
    return this.http.get<Patient>(`${this.apiUrl}/${id}`);
  }

  getPatientByIdentityNumber(identityNumber: string): Observable<Patient> {
    return this.http.get<Patient>(`${this.apiUrl}/by-identity/${identityNumber}`);
  }

  saveSymptomNotes(patientId: number, symptomNotes: string): Observable<Patient> {
    return this.http.patch<Patient>(`${this.apiUrl}/${patientId}/symptoms`, { symptomNotes });
  }

  saveDoctorNotes(patientId: number, doctorNotes: string): Observable<Patient> {
    return this.http.patch<Patient>(`${this.apiUrl}/${patientId}/doctor-notes`, { doctorNotes });
  }

  getDoctorForPatient(patientId: number): Observable<DoctorInfo> {
    return this.http.get<DoctorInfo>(`${this.apiUrl}/${patientId}/doctor`);
  }

  createPatient(patient: CreatePatientDto): Observable<Patient> {
    return this.http.post<Patient>(this.apiUrl, patient);
  }

  assignDoctor(patientId: number, doctorId: number): Observable<Patient> {
    return this.http.patch<Patient>(`${this.apiUrl}/${patientId}/assign-doctor`, { doctorId });
  }

  getDoctors(): Observable<DoctorInfo[]> {
    return this.http.get<DoctorInfo[]>('/api/admin/doctors');
  }

  selectPatient(patient: Patient | null): void {
    this.selectedPatientSubject.next(patient);
  }

  getSelectedPatient(): Patient | null {
    return this.selectedPatientSubject.value;
  }
}
