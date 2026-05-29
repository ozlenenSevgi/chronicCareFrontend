import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DirectMessage } from '../models/direct-message.model';

@Injectable({ providedIn: 'root' })
export class DirectMessageService {
  private readonly api = '/api/DirectMessage';
  constructor(private http: HttpClient) {}

  getConversation(patientId: number, doctorId: number): Observable<DirectMessage[]> {
    return this.http.get<DirectMessage[]>(`${this.api}/conversation`, {
      params: { patientId: patientId.toString(), doctorId: doctorId.toString() }
    });
  }

  send(msg: DirectMessage): Observable<DirectMessage> {
    return this.http.post<DirectMessage>(this.api, msg);
  }
}
