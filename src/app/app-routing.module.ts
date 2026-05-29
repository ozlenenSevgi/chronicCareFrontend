import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { DoctorLoginComponent } from './components/doctor-login/doctor-login.component';
import { AdminLoginComponent } from './components/admin-login/admin-login.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { MeasurementFormComponent } from './components/measurement-form/measurement-form.component';
import { AboutComponent } from './components/about/about.component';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';
import { AdminPatientsComponent } from './components/admin-patients/admin-patients.component';
import { AdminDoctorsComponent } from './components/admin-doctors/admin-doctors.component';
import { PatientHomeComponent } from './components/patient-home/patient-home.component';
import { DoctorMessagesComponent } from './components/doctor-messages/doctor-messages.component';
import { AuthGuard } from './guards/auth.guard';

const routes: Routes = [
  // Auth sayfaları
  { path: 'login',       component: LoginComponent },
  { path: 'doctor-login', component: DoctorLoginComponent },
  { path: 'admin-login',  component: AdminLoginComponent },

  // Doktor ekranları
  { path: 'dashboard',               component: DashboardComponent,       canActivate: [AuthGuard] },
  { path: 'measurement/:patientId',  component: MeasurementFormComponent, canActivate: [AuthGuard] },
  { path: 'doctor/messages',         component: DoctorMessagesComponent,  canActivate: [AuthGuard] },

  // Admin ekranları
  { path: 'admin-dashboard', component: AdminDashboardComponent, canActivate: [AuthGuard] },
  { path: 'admin/patients',  component: AdminPatientsComponent,  canActivate: [AuthGuard] },
  { path: 'admin/doctors',   component: AdminDoctorsComponent,   canActivate: [AuthGuard] },

  // Hasta ekranı
  { path: 'patient-home', component: PatientHomeComponent, canActivate: [AuthGuard] },

  // Hakkında
  { path: 'about', component: AboutComponent },

  { path: '',   redirectTo: '/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/login' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
