import { Measurement } from './measurement.model';
export interface Patient {
  id: number;
  firstName: string;
  lastName: string;
  dateOfBirth?: string;
  chronicDiseaseType: string;
  isCritical: boolean; //her ölçüm sonrası güncellenir ?? burayı geliştir!!
  symptomNotes?: string;
  doctorNotes?: string;
  doctorId?: number;
  measurements?: Measurement[];
}

export interface CreatePatientDto {
  firstName: string;
  lastName: string;
  dateOfBirth?: string;
  chronicDiseaseType: string;
}
