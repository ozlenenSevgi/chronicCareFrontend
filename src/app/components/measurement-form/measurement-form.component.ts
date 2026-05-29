import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { PatientService } from '../../services/patient.service';
import { MeasurementService } from '../../services/measurement.service';
import { ToastService } from '../../services/toast.service';
import { Patient } from '../../models/patient.model';
import { Measurement, MEASUREMENT_TYPES } from '../../models/measurement.model';

@Component({
  selector: 'app-measurement-form',
  templateUrl: './measurement-form.component.html',
  styleUrls: ['./measurement-form.component.css'],
})
export class MeasurementFormComponent implements OnInit, OnDestroy {
  measurementForm!: FormGroup;
  patient: Patient | null = null;
  measurements: Measurement[] = [];
  measurementTypes = MEASUREMENT_TYPES;
  isSubmitting = false;
  isLoadingHistory = false;

  // ── Doctor Notes ───────────────────────────────────────────────────────────
  doctorNotes = '';
  isSavingNotes = false;
  notesSaved = false;

  private sub = new Subscription();

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private patientService: PatientService,
    private measurementService: MeasurementService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.buildForm();

    const patientId = Number(this.route.snapshot.paramMap.get('patientId'));
    this.patient = this.patientService.getSelectedPatient();

    if (!this.patient || this.patient.id !== patientId) {
      this.sub.add(
        this.patientService.getPatientById(patientId).subscribe({
          next: (p) => {
            this.patient = p;
            this.doctorNotes = p.doctorNotes || '';
            // selectPatient triggers ChatWidgetComponent to connect if critical
            this.patientService.selectPatient(p);
          },
          error: () => {
            this.toastService.error('Hasta bilgileri yüklenemedi.');
            this.router.navigate(['/']);
          },
        })
      );
    } else {
      this.doctorNotes = this.patient.doctorNotes || '';
      this.patientService.selectPatient(this.patient);
    }

    this.measurementForm.patchValue({ patientId });
    this.loadHistory(patientId);
  }

  private buildForm(): void {
    this.measurementForm = this.fb.group({
      patientId:       [null, Validators.required],
      measurementType: ['',   Validators.required],
      value:           [null, [Validators.required, Validators.min(0), Validators.max(500)]],
      unit:            [''],
      notes:           ['',   Validators.maxLength(500)],
    });

    this.sub.add(
      this.measurementForm.get('measurementType')!.valueChanges.subscribe((type) => {
        const found = this.measurementTypes.find((m) => m.value === type);
        if (found) this.measurementForm.patchValue({ unit: found.unit }, { emitEvent: false });
      })
    );
  }

  private loadHistory(patientId: number): void {
    this.isLoadingHistory = true;
    this.sub.add(
      this.measurementService.getMeasurementsByPatient(patientId).subscribe({
        next: (data) => { this.measurements = data; this.isLoadingHistory = false; },
        error: () => { this.isLoadingHistory = false; },
      })
    );
  }

  // ── Doctor Notes ───────────────────────────────────────────────────────────

  saveDoctorNotes(): void {
    if (!this.patient) return;
    this.isSavingNotes = true;
    this.notesSaved = false;
    this.patientService.saveDoctorNotes(this.patient.id, this.doctorNotes).subscribe({
      next: (updated) => {
        this.patient = updated;
        this.isSavingNotes = false;
        this.notesSaved = true;
        setTimeout(() => this.notesSaved = false, 3000);
      },
      error: () => {
        this.isSavingNotes = false;
        this.toastService.error('Not kaydedilemedi.');
      }
    });
  }

  // ── Form helpers ───────────────────────────────────────────────────────────

  get f() { return this.measurementForm.controls; }

  get selectedTypeLabel(): string {
    const type = this.measurementForm.get('measurementType')?.value;
    return this.measurementTypes.find((m) => m.value === type)?.label ?? '';
  }

  getFieldError(field: string): string {
    const ctrl = this.measurementForm.get(field);
    if (!ctrl || !ctrl.touched || !ctrl.errors) return '';
    if (ctrl.errors['required'])   return 'Bu alan zorunludur.';
    if (ctrl.errors['min'])        return `Değer 0'dan küçük olamaz.`;
    if (ctrl.errors['max'])        return `Değer 500'den büyük olamaz.`;
    if (ctrl.errors['maxlength'])  return 'Maksimum 500 karakter girilebilir.';
    return 'Geçersiz değer.';
  }

  onSubmit(): void {
    this.measurementForm.markAllAsTouched();
    if (this.measurementForm.invalid) {
      this.toastService.warning('Lütfen formdaki hataları düzeltin.');
      return;
    }
    this.isSubmitting = true;
    const dto = this.measurementForm.value;

    this.sub.add(
      this.measurementService.addMeasurement(dto).subscribe({
        next: (saved) => {
          this.isSubmitting = false;
          this.toastService.success('Ölçüm başarıyla kaydedildi.');
          this.measurements = [saved, ...this.measurements];
          this.measurementForm.reset({ patientId: dto.patientId });

          if (saved.isCritical) {
            this.toastService.warning('⚠️ Kritik ölçüm tespit edildi! Sağlık ekibi bilgilendiriliyor.');
            // Re-select patient so ChatWidget picks up critical status change
            if (this.patient) {
              this.patient = { ...this.patient, isCritical: true };
              this.patientService.selectPatient(this.patient);
            }
          }
        },
        error: (err) => {
          this.isSubmitting = false;
          this.toastService.error('Ölçüm kaydedilemedi. Lütfen tekrar deneyin.');
          console.error(err);
        },
      })
    );
  }

  goBack(): void { this.router.navigate(['/']); }

  ngOnDestroy(): void { this.sub.unsubscribe(); }
}
