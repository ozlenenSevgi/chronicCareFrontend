import {
  Component, OnInit, OnDestroy,
  ViewChild, ElementRef, AfterViewChecked
} from '@angular/core';
import { Subscription } from 'rxjs';
import { PatientService } from '../../services/patient.service';
import { DirectMessageService } from '../../services/direct-message.service';
import { ChatService, ChatMessage } from '../../services/chat.service';
import { AuthService } from '../../services/auth.service';
import { Patient } from '../../models/patient.model';

@Component({
  selector: 'app-doctor-messages',
  templateUrl: './doctor-messages.component.html',
  styleUrls: ['./doctor-messages.component.css'],
})
export class DoctorMessagesComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('msgList') msgList!: ElementRef;

  patients: Patient[] = [];
  selectedPatient: Patient | null = null;
  messages: ChatMessage[] = [];
  newMessage = '';
  isLoadingPatients = false;
  isLoadingMessages = false;
  isConnected = false;
  noToken = false;
  searchTerm = '';

  private shouldScroll = false;
  private sub = new Subscription();

  constructor(
    private patientService: PatientService,
    private msgService: DirectMessageService,
    private chatService: ChatService,
    private auth: AuthService
  ) {}

  get doctorId(): number { return this.auth.currentUser?.doctorId ?? 0; }

  get filteredPatients(): Patient[] {
    if (!this.searchTerm.trim()) return this.patients;
    const t = this.searchTerm.toLowerCase();
    return this.patients.filter(p =>
      p.firstName.toLowerCase().includes(t) ||
      p.lastName.toLowerCase().includes(t) ||
      p.chronicDiseaseType?.toLowerCase().includes(t)
    );
  }

  ngOnInit(): void {
    this.noToken = !this.auth.sessionToken;

    this.sub.add(
      this.chatService.messages$.subscribe(msgs => {
        this.messages = msgs;
        this.shouldScroll = true;
      })
    );

    this.sub.add(
      this.chatService.connected$.subscribe(c => { this.isConnected = c; })
    );

    this.loadPatients();
  }

  loadPatients(): void {
    this.isLoadingPatients = true;
    this.patientService.getPatients().subscribe({
      next: (pts) => {
        this.patients = pts;
        this.isLoadingPatients = false;
        if (pts.length > 0) this.selectPatient(pts[0]);
      },
      error: () => { this.isLoadingPatients = false; }
    });
  }

  selectPatient(patient: Patient): void {
    if (this.selectedPatient?.id === patient.id) return;
    this.selectedPatient = patient;
    this.loadHistory();
  }

  private loadHistory(): void {
    if (!this.selectedPatient || !this.doctorId) return;
    this.isLoadingMessages = true;
    this.chatService.clearMessages();

    this.msgService.getConversation(this.selectedPatient.id, this.doctorId).subscribe({
      next: (msgs) => {
        this.chatService.seedMessages(msgs as ChatMessage[]);
        this.isLoadingMessages = false;
        this.chatService.connect(this.selectedPatient!.id, this.doctorId);
      },
      error: () => {
        this.isLoadingMessages = false;
        this.chatService.connect(this.selectedPatient!.id, this.doctorId);
      }
    });
  }

  sendMessage(): void {
    const content = this.newMessage.trim();
    if (!content || !this.selectedPatient) return;
    this.chatService.sendMessage(content);
    this.newMessage = '';
  }

  onKeydown(e: KeyboardEvent): void {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      this.sendMessage();
    }
  }

  ngAfterViewChecked(): void {
    if (this.shouldScroll && this.msgList) {
      this.msgList.nativeElement.scrollTop = this.msgList.nativeElement.scrollHeight;
      this.shouldScroll = false;
    }
  }

  getPatientInitials(patient: Patient): string {
    return `${(patient.firstName[0] || '')}${(patient.lastName[0] || '')}`.toUpperCase();
  }

  formatTime(sentAt?: string): string {
    if (!sentAt) return '';
    return new Date(sentAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  }

  formatDate(sentAt?: string): string {
    if (!sentAt) return '';
    return new Date(sentAt).toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' });
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
    this.chatService.disconnect();
  }
}
