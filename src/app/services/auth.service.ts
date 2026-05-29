import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

export interface AuthUser {
  role: 'admin' | 'doctor' | 'patient';
  // Admin
  username?: string;
  // Doctor
  sicilNo?: string;
  doctorId?: number;   // Doctor.Id in DB
  // Patient
  identityNumber?: string;
  patientId?: number;  // Patient.Id in DB (from Patients table)
  // Shared
  fullName?: string;
  sessionToken?: string;
}

const STORAGE_KEY = 'cc_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly API = '/api/auth';
  private _user = new BehaviorSubject<AuthUser | null>(this.loadFromStorage());

  user$ = this._user.asObservable();

  constructor(private http: HttpClient) {}

  get currentUser(): AuthUser | null { return this._user.value; }
  get isLoggedIn(): boolean { return !!this._user.value; }
  get sessionToken(): string | undefined { return this._user.value?.sessionToken; }

  adminLogin(username: string, password: string): Observable<any> {
    return this.http.post(`${this.API}/admin-login`, { username, password }).pipe(
      tap((res: any) => {
        this.saveUser({
          role:         'admin',
          username:     res.username,
          sessionToken: res.sessionToken
        });
      })
    );
  }

  doctorLogin(sicilNo: string, password: string): Observable<any> {
    return this.http.post(`${this.API}/doctor-login`, { sicilNo, password }).pipe(
      tap((res: any) => {
        this.saveUser({
          role:         'doctor',
          sicilNo:      res.sicilNo,
          doctorId:     res.id,
          fullName:     res.fullName,
          sessionToken: res.sessionToken
        });
      })
    );
  }

  doctorRegister(sicilNo: string, fullName: string, password: string): Observable<any> {
    return this.http.post(`${this.API}/doctor-register`, { sicilNo, fullName, password });
  }

  patientLogin(identityNumber: string, password: string): Observable<any> {
    return this.http.post(`${this.API}/patient-login`, { identityNumber, password }).pipe(
      tap((res: any) => {
        this.saveUser({
          role:           'patient',
          identityNumber: res.identityNumber,
          fullName:       res.fullName,
          patientId:      res.patientId,
          doctorId:       res.doctorId,
          sessionToken:   res.sessionToken
        });
      })
    );
  }

  patientRegister(identityNumber: string, fullName: string, birthDate: string, chronicDiseaseType: string, password: string, email?: string): Observable<any> {
    return this.http.post(`${this.API}/patient-register`, { identityNumber, fullName, birthDate, chronicDiseaseType, password, email });
  }

  logout(): void {
    this._user.next(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  private saveUser(user: AuthUser): void {
    this._user.next(user);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  }

  private loadFromStorage(): AuthUser | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}
