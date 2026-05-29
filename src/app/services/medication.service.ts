import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Medication } from '../models/medication.model';

@Injectable({ providedIn: 'root' })
export class MedicationService {
  private readonly api = '/api/Medication';
  constructor(private http: HttpClient) {}

  getByPatient(patientId: number): Observable<Medication[]> {
    return this.http.get<Medication[]>(`${this.api}/patient/${patientId}`);
  }

  markTaken(id: number, isTaken: boolean): Observable<Medication> {
    return this.http.patch<Medication>(`${this.api}/${id}/taken`, { isTaken });
  }
}
