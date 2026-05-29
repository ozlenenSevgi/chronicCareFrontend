import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent implements OnInit {
  title = 'ChronicCareUI';
  currentUrl = '';

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe((e: any) => {
        this.currentUrl = e.urlAfterRedirects;
      });
  }

  /** Navbar'ı auth (login) sayfalarında gizle */
  get isAuthRoute(): boolean {
    return (
      this.currentUrl.startsWith('/login') ||
      this.currentUrl.startsWith('/doctor-login') ||
      this.currentUrl.startsWith('/admin-login')
    );
  }
}
