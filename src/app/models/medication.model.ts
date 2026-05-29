export interface Medication {
  id: number;
  patientId: number;
  drugName: string;
  dosage: string;
  scheduledTime: string;
  isTaken: boolean;
  takenAt?: string;
}
