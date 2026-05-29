import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { PatientService } from '../../services/patient.service';
import { MeasurementService } from '../../services/measurement.service';
import { MedicationService } from '../../services/medication.service';
import { Patient } from '../../models/patient.model';
import { DoctorInfo } from '../../models/doctor.model';
import { Measurement } from '../../models/measurement.model';
import { Medication } from '../../models/medication.model';

export interface DayEntry {
  dateFull: Date;
  dateLabel: string;      // "05.04.2026"
  dayName: string;        // "Cumartesi"
  isToday: boolean;
  morning: Measurement[];
  evening: Measurement[];
}

const TYPE_UNITS: Record<string, string> = {
  BloodPressure: 'mmHg',
  BloodSugar: 'mg/dL',
};

const TYPE_LABELS: Record<string, string> = {
  BloodPressure: 'Kan Basıncı',
  BloodSugar: 'Kan Şekeri',
};

@Component({
  selector: 'app-patient-home',
  templateUrl: './patient-home.component.html',
  styleUrls: ['./patient-home.component.css'],
})
export class PatientHomeComponent implements OnInit, OnDestroy {
  private sub = new Subscription();
  patient: Patient | null = null;
  doctor: DoctorInfo | null = null;
  measurements: Measurement[] = [];
  medications: Medication[] = [];

  // ── Hamburger Menu ──
  menuOpen = false;
  menuActiveSection: 'doctor' | 'hospitals' | 'medications' | 'contact' = 'doctor';

  // ── Chat Panel ──
  showChat = false;

  // ── Periodic Tracking ──
  showPeriodicTracking = false;
  dayEntries: DayEntry[] = [];
  newCriticalDetected = false;   // bu session'da kritik ölçüm girildi mi?
  quickAdd = {
    active: false,
    dateLabel: '',
    dateFull: new Date(),
    slot: 'morning' as 'morning' | 'evening',
    type: 'BloodPressure',
    value: null as number | null,
    unit: 'mmHg',
    isSaving: false,
  };

  // ── Symptom Popup ──
  showSymptomPopup = false;
  symptomText = '';
  isSaving = false;
  saved = false;

  today = new Date();

  constructor(
    public auth: AuthService,
    private patientService: PatientService,
    private measurementService: MeasurementService,
    private medicationService: MedicationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const identityNumber = this.auth.currentUser?.identityNumber;
    if (!identityNumber) return;

    this.sub.add(
      this.patientService.getPatientByIdentityNumber(identityNumber).subscribe({
        next: (p) => {
          this.patient = p;
          this.symptomText = p.symptomNotes || '';
          this.showPeriodicTracking = true;

          this.sub.add(
            this.measurementService.getMeasurementsByPatient(p.id).subscribe({
              next: (m) => { this.measurements = m; this.buildDayEntries(); }
            })
          );

          if (p.doctorId) {
            this.sub.add(
              this.patientService.getDoctorForPatient(p.id).subscribe({
                next: (d) => { this.doctor = d; },
                error: () => {}
              })
            );
          }

          this.sub.add(
            this.medicationService.getByPatient(p.id).subscribe({
              next: (meds) => { this.medications = meds; },
              error: () => {}
            })
          );
        },
        error: () => {}
      })
    );
  }

  ngOnDestroy(): void { this.sub.unsubscribe(); }

  // ── Day Entries ────────────────────────────────────
  buildDayEntries(): void {
    const entries: DayEntry[] = [];
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);

      const dayMs = this.measurements.filter(m => {
        if (!m.measuredAt) return false;
        const md = new Date(m.measuredAt);
        return md >= d && md < next;
      });

      entries.push({
        dateFull: new Date(d),
        dateLabel: d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' }),
        dayName: d.toLocaleDateString('tr-TR', { weekday: 'long' }),
        isToday: i === 0,
        morning: dayMs.filter(m => new Date(m.measuredAt!).getHours() < 13),
        evening: dayMs.filter(m => new Date(m.measuredAt!).getHours() >= 13),
      });
    }
    // Bugün en üstte
    this.dayEntries = entries.reverse();
  }

  // ── Quick Add ──────────────────────────────────────
  openQuickAdd(entry: DayEntry, slot: 'morning' | 'evening'): void {
    this.quickAdd = {
      active: true,
      dateLabel: entry.dateLabel,
      dateFull: entry.dateFull,
      slot,
      type: 'BloodPressure',
      value: null,
      unit: 'mmHg',
      isSaving: false,
    };
  }

  closeQuickAdd(): void {
    this.quickAdd.active = false;
  }

  onQuickTypeChange(): void {
    this.quickAdd.unit = TYPE_UNITS[this.quickAdd.type] ?? '';
  }

  getTypeLabel(type: string): string {
    return TYPE_LABELS[type] ?? type;
  }

  submitQuickAdd(): void {
    if (!this.patient || !this.quickAdd.value) return;
    const hour = this.quickAdd.slot === 'morning' ? 8 : 20;
    const dt = new Date(this.quickAdd.dateFull);
    dt.setHours(hour, 0, 0, 0);

    this.quickAdd.isSaving = true;
    this.measurementService.addMeasurement({
      patientId: this.patient.id,
      measurementType: this.quickAdd.type,
      value: this.quickAdd.value,
      unit: this.quickAdd.unit,
      measuredAt: dt.toISOString(),
    }).subscribe({
      next: (saved) => {
        this.measurements = [saved, ...this.measurements];
        this.buildDayEntries();
        this.quickAdd.active = false;
        this.quickAdd.isSaving = false;
        if (saved.isCritical) this.newCriticalDetected = true;
      },
      error: () => { this.quickAdd.isSaving = false; }
    });
  }

  getMeasurementByType(list: Measurement[], type: string): Measurement | undefined {
    return list.find(m => m.measurementType === type);
  }

  // ── Tracking → Symptom flow ────────────────────────
  continueFromTracking(): void {
    this.showPeriodicTracking = false;
    if (this.newCriticalDetected) {
      this.showSymptomPopup = true;
    }
  }

  // ── Edit Measurement ──────────────────────────────
  editingId: number | null = null;
  editingValue: number | null = null;

  startEdit(m: Measurement): void {
    this.editingId = m.id!;
    this.editingValue = m.value;
  }

  cancelEdit(): void {
    this.editingId = null;
    this.editingValue = null;
  }

  saveEdit(m: Measurement): void {
    if (!this.editingValue || !m.id) return;
    this.measurementService.updateMeasurement(m.id, this.editingValue).subscribe({
      next: (updated) => {
        const idx = this.measurements.findIndex(x => x.id === m.id);
        if (idx > -1) this.measurements[idx] = updated;
        this.buildDayEntries();
        if (updated.isCritical) this.newCriticalDetected = true;
        this.editingId = null;
        this.editingValue = null;
      }
    });
  }

  // ── Chart Modal ────────────────────────────────────
  chartModal: { type: 'bp' | 'sugar'; data: Measurement[]; title: string; unit: string; color: string } | null = null;

  openChartModal(type: 'bp' | 'sugar'): void {
    if (type === 'bp') {
      this.chartModal = { type, data: this.bpChartData, title: 'Tansiyon Değerleri', unit: 'mmHg', color: this.latestBP?.isCritical ? '#F87171' : '#2DD4BF' };
    } else {
      this.chartModal = { type, data: this.sugarChartData, title: 'Şeker Değerleri', unit: 'mg/dL', color: '#FBBF24' };
    }
  }

  closeChartModal(): void { this.chartModal = null; }

  // ── Symptom popup ──────────────────────────────────
  saveSymptoms(): void {
    if (!this.patient) return;
    this.isSaving = true;
    this.patientService.saveSymptomNotes(this.patient.id, this.symptomText).subscribe({
      next: (updated) => {
        this.patient = updated;
        this.isSaving = false;
        this.saved = true;
      },
      error: () => { this.isSaving = false; }
    });
  }

  // ── Wellness ───────────────────────────────────────
  get fullName(): string { return this.auth.currentUser?.fullName || 'Hasta'; }
  get firstName(): string { return this.fullName.split(' ')[0]; }

  get todayLabel(): string {
    return this.today.toLocaleDateString('tr-TR', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });
  }

  get wellnessScore(): number {
    const bp = this.latestBP;
    if (bp) {
      if (bp.value < 120) return 92;
      if (bp.value < 130) return 78;
      if (bp.value < 140) return 62;
      if (bp.value < 160) return 42;
      if (bp.value < 180) return 26;
      return 14;
    }
    const sugar = this.latestSugar;
    if (sugar) {
      if (sugar.value >= 70 && sugar.value <= 140) return 88;
      if (sugar.value > 140 && sugar.value <= 200) return 55;
      return 28;
    }
    return this.patient?.isCritical ? 25 : 75;
  }

  get wellnessLabel(): string {
    const s = this.wellnessScore;
    if (s >= 80) return 'Çok İyi'; if (s >= 60) return 'İyi';
    if (s >= 40) return 'Orta';   if (s >= 20) return 'Dikkat';
    return 'Kritik';
  }

  get wellnessColor(): string {
    const s = this.wellnessScore;
    if (s >= 80) return '#34D399'; if (s >= 60) return '#2DD4BF';
    if (s >= 40) return '#FBBF24'; if (s >= 20) return '#F97316';
    return '#F87171';
  }

  get arcDasharray(): string {
    const circ = 2 * Math.PI * 58;
    return `${(this.wellnessScore / 100) * circ} ${circ}`;
  }

  get emojiState(): 'happy' | 'neutral' | 'sad' {
    const s = this.wellnessScore;
    return s >= 70 ? 'happy' : s >= 40 ? 'neutral' : 'sad';
  }

  get latestBP(): Measurement | null {
    return this.measurements.find(m =>
      m.measurementType === 'BloodPressure' ||
      m.measurementType?.toLowerCase().includes('basın') ||
      m.measurementType?.toLowerCase().includes('basinci')
    ) ?? null;
  }

  get latestSugar(): Measurement | null {
    return this.measurements.find(m =>
      m.measurementType === 'BloodSugar' ||
      m.measurementType?.toLowerCase().includes('şeker')
    ) ?? null;
  }

  get doctorInitials(): string {
    if (!this.doctor?.fullName) return '?';
    return this.doctor.fullName.replace('Dr. ', '').split(' ')
      .map(w => w[0]).join('').substring(0, 2).toUpperCase();
  }

  get doctorsForChat(): DoctorInfo[] {
    return this.doctor ? [this.doctor] : [];
  }

  // ── Sparkline Charts ──────────────────────────────
  get bpChartData(): Measurement[] {
    return this.sortedForChart(['BloodPressure', 'basın', 'basinci']);
  }

  get sugarChartData(): Measurement[] {
    return this.sortedForChart(['BloodSugar', 'şeker', 'sugar']);
  }

  private sortedForChart(keys: string[]): Measurement[] {
    return [...this.measurements]
      .filter(m => keys.some(k =>
        m.measurementType === k ||
        m.measurementType?.toLowerCase().includes(k.toLowerCase())
      ))
      .sort((a, b) => +new Date(a.measuredAt ?? 0) - +new Date(b.measuredAt ?? 0))
      .slice(-10);
  }

  private toPoints(data: Measurement[], w: number, h: number): { x: number; y: number }[] {
    const vals = data.map(m => m.value);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const range = max - min || 1;
    const pad = 4;
    return vals.map((v, i) => ({
      x: data.length === 1 ? w / 2 : (i / (data.length - 1)) * w,
      y: (h - pad) - ((v - min) / range) * (h - pad * 2)
    }));
  }

  sparklineLine(data: Measurement[], w = 200, h = 46): string {
    if (!data.length) return '';
    const pts = this.toPoints(data, w, h);
    if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const mx = (pts[i].x + pts[i + 1].x) / 2;
      d += ` C ${mx} ${pts[i].y} ${mx} ${pts[i + 1].y} ${pts[i + 1].x} ${pts[i + 1].y}`;
    }
    return d;
  }

  sparklineArea(data: Measurement[], w = 200, h = 46): string {
    const line = this.sparklineLine(data, w, h);
    if (!line || !data.length) return '';
    const pts = this.toPoints(data, w, h);
    const lx = pts[pts.length - 1].x;
    return `${line} L ${lx} ${h} L 0 ${h} Z`;
  }

  chartLabels(data: Measurement[]): string[] {
    if (!data.length) return [];
    const n = Math.min(data.length, 5);
    if (n === 1) {
      const t = new Date(data[0].measuredAt!);
      return [`${t.getHours().toString().padStart(2, '0')}h`];
    }
    return Array.from({ length: n }, (_, i) => {
      const idx = Math.round(i * (data.length - 1) / (n - 1));
      const t = new Date(data[idx].measuredAt!);
      return `${t.getHours().toString().padStart(2, '0')}h`;
    });
  }

  lastPoint(data: Measurement[], w = 200, h = 46): { x: number; y: number } | null {
    if (!data.length) return null;
    const pts = this.toPoints(data, w, h);
    return pts[pts.length - 1];
  }

  formatTime(sentAt?: string): string {
    if (!sentAt) return '—';
    return new Date(sentAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  }

  formatDate(sentAt?: string): string {
    if (!sentAt) return '—';
    return new Date(sentAt).toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' });
  }

  lastMeasurementsDesc(data: Measurement[]): Measurement[] {
    return [...data].slice(-8).reverse();
  }

  get patientAge(): number | null {
    const dob = this.patient?.dateOfBirth;
    if (!dob) return null;
    const diff = Date.now() - new Date(dob).getTime();
    return Math.floor(diff / (365.25 * 24 * 3600 * 1000));
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
