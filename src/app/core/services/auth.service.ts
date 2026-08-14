import { Injectable, signal, computed, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, throwError, of } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { API_URL } from '../constants/api.constants';
import { LoginRequest, RegisterRequest } from '../models/auth.model';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  // State Signals
  readonly currentUser = signal<User | null>(null);
  readonly isAuthenticated = computed(() => !!this.currentUser());
  readonly isLoading = signal<boolean>(false);
  readonly authError = signal<string | null>(null);

  constructor() {
    this.restoreSession();
  }

  restoreSession(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.http.get<User>(`${API_URL}/auth/profile`).pipe(
      catchError(() => {
        this.currentUser.set(null);
        return of(null);
      })
    ).subscribe((user) => {
      if (user) {
        this.currentUser.set(user);
      }
    });
  }

  login(credentials: LoginRequest): Observable<{ user: User }> {
    this.isLoading.set(true);
    this.authError.set(null);

    return this.http.post<{ user: User }>(`${API_URL}/auth/login`, credentials).pipe(
      tap((res) => {
        this.currentUser.set(res.user);
        this.isLoading.set(false);
      }),
      catchError((error: HttpErrorResponse) => {
        this.isLoading.set(false);
        const errorMessage = this.extractErrorMessage(error);
        this.authError.set(errorMessage);
        return throwError(() => new Error(errorMessage));
      })
    );
  }

  register(data: RegisterRequest): Observable<User> {
    this.isLoading.set(true);
    this.authError.set(null);

    return this.http.post<User>(`${API_URL}/auth/register`, data).pipe(
      tap((user) => {
        this.currentUser.set(user);
        this.isLoading.set(false);
      }),
      catchError((error: HttpErrorResponse) => {
        this.isLoading.set(false);
        const errorMessage = this.extractErrorMessage(error);
        this.authError.set(errorMessage);
        return throwError(() => new Error(errorMessage));
      })
    );
  }

  logout(): void {
    this.http.post(`${API_URL}/auth/logout`, {}).pipe(
      catchError(() => of(null))
    ).subscribe(() => {
      this.currentUser.set(null);
      this.authError.set(null);
      this.router.navigate(['/login']);
    });
  }

  private extractErrorMessage(error: HttpErrorResponse): string {
    if (error.status === 0) {
      return 'Unable to connect to the server.';
    }

    const message = error.error?.message;
    if (Array.isArray(message)) {
      return message.join('. ');
    }
    if (typeof message === 'string') {
      return message;
    }

    return error.statusText || 'An error occurred during authentication.';
  }
}
