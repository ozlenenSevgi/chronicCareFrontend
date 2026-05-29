import { Injectable } from '@angular/core';
import {
  HttpInterceptor, HttpRequest, HttpHandler,
  HttpEvent, HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

@Injectable()
export class HttpErrorInterceptor implements HttpInterceptor {

  constructor(
    private auth: AuthService,
    private toast: ToastService,
    private router: Router
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      catchError((err: HttpErrorResponse) => {
        switch (err.status) {
          case 0:
            this.toast.error('Sunucuya bağlanılamıyor. Lütfen internet bağlantınızı kontrol edin.');
            break;
          case 400:
            // Let components handle their own validation messages
            break;
          case 401:
            this.toast.warning('Oturumunuz sona erdi. Lütfen tekrar giriş yapın.');
            this.auth.logout();
            this.router.navigate(['/login']);
            break;
          case 403:
            this.toast.error('Bu işlem için yetkiniz bulunmuyor.');
            break;
          case 404:
            // Silently handled by components
            break;
          case 500:
            this.toast.error('Sunucu hatası oluştu. Lütfen tekrar deneyin.');
            break;
          default:
            if (err.status >= 500) {
              this.toast.error('Beklenmeyen bir hata oluştu.');
            }
        }
        return throwError(() => err);
      })
    );
  }
}
