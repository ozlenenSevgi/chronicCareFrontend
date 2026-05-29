export interface DirectMessage {
  id?: number;
  patientId: number;
  doctorId: number;
  content: string;
  sentAt?: string;
  senderType: 'patient' | 'doctor';
}
