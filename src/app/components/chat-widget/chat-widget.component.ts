import {
  Component, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewChecked
} from '@angular/core';
import { Subscription } from 'rxjs';
import { ChatService, ChatMessage } from '../../services/chat.service';
import { PatientService } from '../../services/patient.service';
import { AuthService } from '../../services/auth.service';
import { Patient } from '../../models/patient.model';

@Component({
  selector: 'app-chat-widget',
  templateUrl: './chat-widget.component.html',
  styleUrls: ['./chat-widget.component.css'],
})
export class ChatWidgetComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('messagesEnd') messagesEnd!: ElementRef;

  messages: ChatMessage[] = [];
  newMessage   = '';
  isOpen       = false;
  isConnected  = false;
  unreadCount  = 0;
  currentPatient: Patient | null = null;

  private shouldScroll = false;
  private prevCount    = 0;
  private sub          = new Subscription();

  constructor(
    private chatService: ChatService,
    private patientService: PatientService,
    private authService: AuthService
  ) {}

  get isActive():   boolean { return !!this.currentPatient?.doctorId; }
  get isCritical(): boolean { return this.currentPatient?.isCritical === true; }

  ngOnInit(): void {
    this.sub.add(
      this.patientService.selectedPatient$.subscribe(async (patient) => {
        this.currentPatient = patient;
        if (patient?.doctorId) {
          await this.chatService.connect(patient.id, patient.doctorId);
        } else {
          this.isOpen = false;
          await this.chatService.disconnect();
        }
      })
    );

    this.sub.add(
      this.chatService.messages$.subscribe(msgs => {
        if (!this.isOpen && msgs.length > this.prevCount) {
          this.unreadCount += msgs.length - this.prevCount;
        }
        this.prevCount = msgs.length;
        this.messages  = msgs;
        this.shouldScroll = true;
      })
    );

    this.sub.add(
      this.chatService.connected$.subscribe(c => { this.isConnected = c; })
    );
  }

  ngAfterViewChecked(): void {
    if (this.shouldScroll && this.messagesEnd) {
      this.messagesEnd.nativeElement.scrollIntoView({ behavior: 'smooth' });
      this.shouldScroll = false;
    }
  }

  toggleChat(): void {
    if (!this.isActive) return;
    this.isOpen = !this.isOpen;
    if (this.isOpen) {
      this.unreadCount  = 0;
      this.shouldScroll = true;
    }
  }

  sendMessage(): void {
    const content = this.newMessage.trim();
    if (!content) return;
    this.chatService.sendMessage(content);
    this.newMessage   = '';
    this.shouldScroll = true;
  }

  onKeyEnter(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  isOwnMessage(msg: ChatMessage): boolean {
    const role = this.authService.currentUser?.role;
    return role === 'doctor'
      ? msg.senderType === 'doctor'
      : msg.senderType === 'patient';
  }

  getSenderLabel(msg: ChatMessage): string {
    return msg.senderName || (msg.senderType === 'doctor' ? 'Doktor' : 'Hasta');
  }

  formatTime(sentAt?: string): string {
    const d = sentAt ? new Date(sentAt) : null;
    return d ? d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : '';
  }

  ngOnDestroy(): void { this.sub.unsubscribe(); }
}
