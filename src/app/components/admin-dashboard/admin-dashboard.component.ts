import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

interface AdminStats {
  totalPatients: number;
  criticalPatients: number;
  stablePatients: number;
  totalDoctors: number;
  totalPatientAccounts: number;
}

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css'],
})
export class AdminDashboardComponent implements OnInit {
  stats: AdminStats = {
    totalPatients: 0,
    criticalPatients: 0,
    stablePatients: 0,
    totalDoctors: 0,
    totalPatientAccounts: 0,
  };
  isLoading = true;

  constructor(
    private http: HttpClient,
    private auth: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.http.get<AdminStats>('/api/admin/stats').subscribe({
      next: (data) => {
        this.stats = data;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      },
    });
  }

  get adminName(): string {
    return this.auth.currentUser?.username || 'Admin';
  }

  /** Donut chart: hasta yüzdesi (0-100) */
  get patientArc(): string {
    const total = this.stats.totalPatients + this.stats.totalDoctors;
    if (total === 0) return '0 100';
    return `${((this.stats.totalPatients / total) * 100).toFixed(1)} 100`;
  }

  /** Donut chart: doktor yüzdesi */
  get doctorArc(): string {
    const total = this.stats.totalPatients + this.stats.totalDoctors;
    if (total === 0) return '0 100';
    return `${((this.stats.totalDoctors / total) * 100).toFixed(1)} 100`;
  }

  /** Doktor segmentinin offset'i (hasta segmentinden sonra başlar) */
  get doctorOffset(): number {
    const total = this.stats.totalPatients + this.stats.totalDoctors;
    if (total === 0) return 25;
    return 25 - (this.stats.totalPatients / total) * 100;
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
