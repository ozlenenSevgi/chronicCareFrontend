import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpErrorInterceptor } from './interceptors/http-error.interceptor';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LoginComponent } from './components/login/login.component';
import { DoctorLoginComponent } from './components/doctor-login/doctor-login.component';
import { AdminLoginComponent } from './components/admin-login/admin-login.component';
import { AboutComponent } from './components/about/about.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { MeasurementFormComponent } from './components/measurement-form/measurement-form.component';
import { ChatWidgetComponent } from './components/chat-widget/chat-widget.component';
import { ToastComponent } from './components/toast/toast.component';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';
import { AdminPatientsComponent } from './components/admin-patients/admin-patients.component';
import { AdminDoctorsComponent } from './components/admin-doctors/admin-doctors.component';
import { PatientHomeComponent } from './components/patient-home/patient-home.component';
import { MedicationSidebarComponent } from './components/shared/medication-sidebar/medication-sidebar.component';
import { DoctorChatComponent } from './components/shared/doctor-chat/doctor-chat.component';
import { DoctorMessagesComponent } from './components/doctor-messages/doctor-messages.component';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    DoctorLoginComponent,
    AdminLoginComponent,
    AboutComponent,
    DashboardComponent,
    MeasurementFormComponent,
    ChatWidgetComponent,
    ToastComponent,
    AdminDashboardComponent,
    AdminPatientsComponent,
    AdminDoctorsComponent,
    PatientHomeComponent,
    MedicationSidebarComponent,
    DoctorChatComponent,
    DoctorMessagesComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
  ],
  providers: [
    { provide: HTTP_INTERCEPTORS, useClass: HttpErrorInterceptor, multi: true },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
