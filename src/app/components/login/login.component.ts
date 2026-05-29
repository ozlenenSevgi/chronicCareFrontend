import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent {
  mode: 'login' | 'register' = 'login';
  isLoading = false;
  errorMsg = '';
  successMsg = '';
  todayStr = new Date().toISOString().split('T')[0];

  loginForm: FormGroup;
  registerForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      identityNumber: ['', [Validators.required, Validators.minLength(11), Validators.maxLength(11)]],
      password: ['', [Validators.required, Validators.minLength(4)]],
    });

    this.registerForm = this.fb.group({
      identityNumber:      ['', [Validators.required, Validators.minLength(11), Validators.maxLength(11)]],
      fullName:            ['', [Validators.required, Validators.minLength(2)]],
      birthDate:           ['', Validators.required],
      chronicDiseaseType:  ['', Validators.required],
      password:            ['', [Validators.required, Validators.minLength(6)]],
      passwordConfirm:     ['', Validators.required],
      email:               ['', Validators.email],
    });
  }

  switchMode(m: 'login' | 'register'): void {
    this.mode = m;
    this.errorMsg = '';
    this.successMsg = '';
  }

  onLogin(): void {
    if (this.loginForm.invalid) return;
    this.isLoading = true;
    this.errorMsg = '';
    const { identityNumber, password } = this.loginForm.value;

    this.auth.patientLogin(identityNumber, password).subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/patient-home']);
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMsg = err.error?.message || 'TC kimlik no veya şifre hatalı.';
      },
    });
  }

  onRegister(): void {
    if (this.registerForm.invalid) return;
    const { identityNumber, fullName, birthDate, chronicDiseaseType, password, passwordConfirm, email } = this.registerForm.value;

    if (password !== passwordConfirm) {
      this.errorMsg = 'Şifreler eşleşmiyor.';
      return;
    }

    this.isLoading = true;
    this.errorMsg = '';

    this.auth.patientRegister(identityNumber, fullName, birthDate, chronicDiseaseType, password, email || undefined).subscribe({
      next: () => {
        this.isLoading = false;
        this.successMsg = 'Kayıt başarılı! Şimdi giriş yapabilirsiniz.';
        this.registerForm.reset();
        setTimeout(() => this.switchMode('login'), 1500);
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMsg = err.error?.message || 'Kayıt başarısız.';
      },
    });
  }
}
