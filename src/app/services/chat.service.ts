import { Injectable, NgZone, OnDestroy } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { AuthService } from './auth.service';

export interface ChatMessage {
  id?: number;
  patientId: number;
  doctorId: number;
  content: string;
  sentAt?: string;
  senderType: 'patient' | 'doctor';
  senderName?: string;
}

export interface ChatError {
  occurredAt: Date;
  context: string;
}

@Injectable({ providedIn: 'root' })
export class ChatService implements OnDestroy {
  private readonly hubUrl = '/chatHub';

  private hubConnection: any = null;
  private _patientId = 0;
  private _doctorId  = 0;
  private _connected = false;

  private messagesSubject  = new BehaviorSubject<ChatMessage[]>([]);
  private connectedSubject = new BehaviorSubject<boolean>(false);
  private errorsSubject    = new BehaviorSubject<ChatError[]>([]);

  messages$  = this.messagesSubject.asObservable();
  connected$ = this.connectedSubject.asObservable();
  errors$    = this.errorsSubject.asObservable();

  constructor(private auth: AuthService, private ngZone: NgZone) {}

  async connect(patientId: number, doctorId: number): Promise<void> {
    const token = this.auth.sessionToken;
    if (!token) {
      console.warn('[ChatService] No session token — user not logged in.');
      return;
    }

    if (this._connected && this._patientId === patientId && this._doctorId === doctorId) {
      return;
    }

    await this.disconnect();
    this._patientId = patientId;
    this._doctorId  = doctorId;

    try {
      const signalR = await import('@microsoft/signalr');

      this.hubConnection = new signalR.HubConnectionBuilder()
        .withUrl(
          `${this.hubUrl}` +
          `?token=${encodeURIComponent(token)}` +
          `&patientId=${patientId}` +
          `&doctorId=${doctorId}`
        )
        .withAutomaticReconnect([0, 2000, 5000, 10000])
        .configureLogging(signalR.LogLevel.Warning)
        .build();

      // ── SignalR callbacks run outside Angular zone.
      //    NgZone.run() ensures BehaviorSubject emissions trigger change detection.
      this.hubConnection.on('ReceiveMessage', (msg: ChatMessage) => {
        this.ngZone.run(() => {
          const current = this.messagesSubject.value;
          const isDuplicate = msg.id != null && current.some(m => m.id === msg.id);
          if (!isDuplicate) {
            this.messagesSubject.next([...current, msg]);
          }
        });
      });

      this.hubConnection.onclose(() => {
        this.ngZone.run(() => {
          this._connected = false;
          this.connectedSubject.next(false);
        });
      });

      this.hubConnection.onreconnected(() => {
        this.ngZone.run(() => {
          this._connected = true;
          this.connectedSubject.next(true);
        });
      });

      await this.hubConnection.start();
      this._connected = true;
      this.connectedSubject.next(true);

    } catch (err) {
      console.warn('[ChatService] SignalR connection failed:', err);
      this._connected = false;
      this.connectedSubject.next(false);
      this.logError('Bağlantı kurulamadı');
    }
  }

  sendMessage(content: string): void {
    if (!this.hubConnection || !this._connected) {
      this.logError('Mesaj gönderilemedi — bağlantı yok');
      return;
    }
    this.hubConnection
      .invoke('SendMessage', this._patientId, this._doctorId, content)
      .catch((err: any) => {
        console.error('[ChatService] SendMessage failed:', err);
        this.logError('Mesaj iletilemedi');
      });
  }

  private logError(context: string): void {
    const current = this.errorsSubject.value;
    this.errorsSubject.next([...current, { occurredAt: new Date(), context }]);
  }

  seedMessages(msgs: ChatMessage[]): void {
    this.messagesSubject.next(msgs);
  }

  clearMessages(): void {
    this.messagesSubject.next([]);
  }

  async disconnect(): Promise<void> {
    if (this.hubConnection) {
      try { await this.hubConnection.stop(); } catch { /* already stopped */ }
      this.hubConnection = null;
    }
    this._connected = false;
    this.connectedSubject.next(false);
  }

  ngOnDestroy(): void { this.disconnect(); }
}
