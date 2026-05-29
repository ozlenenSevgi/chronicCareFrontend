export interface Measurement {
  id?: number;
  patientId: number;
  measurementType: string;
  value: number;
  unit?: string;
  measuredAt?: string;
  notes?: string;
  isCritical?: boolean;
}

export interface CreateMeasurementDto {
  patientId: number;
  measurementType: string;
  value: number;
  unit?: string;
  notes?: string;
  measuredAt?: string;
}

export const MEASUREMENT_TYPES = [
  { value: 'BloodPressure', label: 'Kan Basıncı', unit: 'mmHg' },
  { value: 'BloodSugar', label: 'Kan Şekeri', unit: 'mg/dL' },
  { value: 'HeartRate', label: 'Kalp Hızı', unit: 'bpm' },
  { value: 'Temperature', label: 'Vücut Sıcaklığı', unit: '°C' },
  { value: 'OxygenSaturation', label: 'Oksijen Saturasyonu', unit: '%' },
  { value: 'Weight', label: 'Kilo', unit: 'kg' },
];
