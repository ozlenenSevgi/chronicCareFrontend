import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Measurement, CreateMeasurementDto } from '../models/measurement.model';

@Injectable({
  providedIn: 'root',
})
export class MeasurementService {
  private readonly apiUrl = '/api/Measurement';

  constructor(private http: HttpClient) {}

  getMeasurementsByPatient(patientId: number): Observable<Measurement[]> {
    return this.http.get<Measurement[]>(`${this.apiUrl}/patient/${patientId}`);
  }

  getMeasurementById(id: number): Observable<Measurement> {
    return this.http.get<Measurement>(`${this.apiUrl}/${id}`);
  }

  addMeasurement(dto: CreateMeasurementDto): Observable<Measurement> {
    return this.http.post<Measurement>(this.apiUrl, dto);
  }

  updateMeasurement(id: number, value: number): Observable<Measurement> {
    return this.http.patch<Measurement>(`${this.apiUrl}/${id}`, { value });
  }

  deleteMeasurement(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
