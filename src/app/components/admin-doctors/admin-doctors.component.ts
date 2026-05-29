import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

interface AdminDoctor { id: number; sicilNo: string; fullName: string; }

@Component({
  selector: 'app-admin-doctors',
  templateUrl: './admin-doctors.component.html',
  styleUrls: ['./admin-doctors.component.css'],
})
export class AdminDoctorsComponent implements OnInit {
  doctors: AdminDoctor[] = [];
  isLoading = true;
  searchTerm = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.http.get<AdminDoctor[]>('/api/admin/doctors').subscribe({
      next: (d) => { this.doctors = d; this.isLoading = false; },
      error: () => { this.isLoading = false; },
    });
  }

  get filtered(): AdminDoctor[] {
    if (!this.searchTerm.trim()) return this.doctors;
    const t = this.searchTerm.toLowerCase();
    return this.doctors.filter(d =>
      d.fullName.toLowerCase().includes(t) || d.sicilNo.toLowerCase().includes(t)
    );
  }
}
