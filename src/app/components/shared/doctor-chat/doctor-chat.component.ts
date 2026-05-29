import {
  Component, Input, OnInit, OnChanges, OnDestroy,
  SimpleChanges, ViewChild, ElementRef, AfterViewChecked
} from '@angular/core';
import { Subscription } from 'rxjs';
import { DirectMessageService } from '../../../services/direct-message.service';
import { ChatService, ChatMessage } from '../../../services/chat.service';
import { AuthService } from '../../../services/auth.service';
import { DoctorInfo } from '../../../models/doctor.model';

@Component({
  selector: 'app-doctor-chat',
  templateUrl: './doctor-chat.component.html',
  styleUrls: ['./doctor-chat.component.css'],
})
export class DoctorChatComponent implements OnInit, OnChanges, AfterViewChecked, OnDestroy {
  @Input() patientId!: number;
  @Input() doctors: DoctorInfo[] = [];

  @ViewChild('msgList') msgList!: ElementRef;

  selectedDoctor: DoctorInfo | null = null;
  messages: ChatMessage[] = [];
  newMessage   = '';
  isSending    = false;
  isLoading    = false;
  isConnected  = false;
  noToken      = false;

  private shouldScroll = false;
  private sub = new Subscription();

  constructor(
    private msgService: DirectMessageService,
    private chatService: ChatService,
    private auth: AuthService
  ) {}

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
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.doctors.length > 0 && !this.selectedDoctor) {
      this.selectDoctor(this.doctors[0]);
    }
  }

  // ── Doctor selection ──────────────────────────────────────────────────────

  selectDoctor(doc: DoctorInfo): void {
    if (this.selectedDoctor?.id === doc.id) return;
    this.selectedDoctor = doc;
    this.loadHistory();
  }

  // ── History + realtime setup ──────────────────────────────────────────────

  private loadHistory(): void {
    if (!this.selectedDoctor || !this.patientId) return;

    this.isLoading = true;
    this.chatService.clearMessages();

    this.msgService.getConversation(this.patientId, this.selectedDoctor.id).subscribe({
      next: (msgs) => {
        // Seed the service with REST history, then open the realtime channel
        this.chatService.seedMessages(msgs as ChatMessage[]);
        this.isLoading = false;
        this.openRealtimeChannel();
      },
      error: () => {
        this.isLoading = false;
        this.openRealtimeChannel();
      }
    });
  }

  private openRealtimeChannel(): void {
    if (!this.selectedDoctor) return;
    // connect() is idempotent and reads the session token from AuthService
    this.chatService.connect(this.patientId, this.selectedDoctor.id);
  }

  // ── Messaging ─────────────────────────────────────────────────────────────

  sendMessage(): void {
    const content = this.newMessage.trim();
    if (!content || !this.selectedDoctor) return;
    // Hub persists + broadcasts; message arrives back via ReceiveMessage event
    this.chatService.sendMessage(content);
    this.newMessage = '';
  }

  onKeydown(e: KeyboardEvent): void {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      this.sendMessage();
    }
  }

  // ── Helpers ───────────────────────────────────────────────────────────────

  ngAfterViewChecked(): void {
    if (this.shouldScroll && this.msgList) {
      this.msgList.nativeElement.scrollTop = this.msgList.nativeElement.scrollHeight;
      this.shouldScroll = false;
    }
  }

  formatTime(sentAt?: string): string {
    if (!sentAt) return '';
    return new Date(sentAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  }

  formatDate(sentAt?: string): string {
    if (!sentAt) return '';
    return new Date(sentAt).toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' });
  }

  getDoctorInitials(doc: DoctorInfo): string {
    return doc.fullName.replace('Dr. ', '').split(' ')
      .map(w => w[0]).join('').substring(0, 2).toUpperCase();
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
    this.chatService.disconnect();
  }
}
