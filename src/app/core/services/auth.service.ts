import { Injectable, signal, computed, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { API_URL } from '../constants/api.constants';
import { AuthResponse, JwtPayload, LoginRequest, RegisterRequest } from '../models/auth.model';
import { User, UserRole } from '../models/user.model';

const TOKEN_KEY = 'bookher_auth_token';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  // State Signals
  readonly currentUser = signal<User | null>(null);
  readonly token = signal<string | null>(null);
  readonly isAuthenticated = computed(() => !!this.currentUser());
  readonly isLoading = signal<boolean>(false);
  readonly authError = signal<string | null>(null);

  constructor() {
    this.restoreSession();
  }

  private restoreSession(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const storedToken = localStorage.getItem(TOKEN_KEY);
    if (!storedToken) return;

    const payload = this.decodeTokenPayload(storedToken);
    if (!payload || (payload.exp && payload.exp * 1000 < Date.now())) {
      this.clearStoredSession();
      return;
    }

    this.token.set(storedToken);
    this.currentUser.set({
      id: payload.sub,
      username: payload.username,
      email: payload.email,
      role: (payload.role as UserRole) || UserRole.USER,
    });
  }

  login(credentials: LoginRequest): Observable<AuthResponse> {
    this.isLoading.set(true);
    this.authError.set(null);

    return this.http.post<AuthResponse>(`${API_URL}/auth/login`, credentials).pipe(
      tap((res) => {
        this.setSession(res.access_token);
        this.isLoading.set(false);
      }),
      catchError((error: HttpErrorResponse) => {
        this.isLoading.set(false);
        const userFriendlyMessage = this.extractErrorMessage(error, 'login');
        this.authError.set(userFriendlyMessage);
        return throwError(() => new Error(userFriendlyMessage));
      })
    );
  }

  register(data: RegisterRequest): Observable<User> {
    this.isLoading.set(true);
    this.authError.set(null);

    return this.http.post<User>(`${API_URL}/auth/register`, data).pipe(
      tap(() => {
        this.isLoading.set(false);
      }),
      catchError((error: HttpErrorResponse) => {
        this.isLoading.set(false);
        const userFriendlyMessage = this.extractErrorMessage(error, 'register');
        this.authError.set(userFriendlyMessage);
        return throwError(() => new Error(userFriendlyMessage));
      })
    );
  }

  logout(): void {
    this.clearStoredSession();
    this.router.navigate(['/login']);
  }

  private setSession(accessToken: string): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(TOKEN_KEY, accessToken);
    }
    this.token.set(accessToken);

    const payload = this.decodeTokenPayload(accessToken);
    if (payload) {
      this.currentUser.set({
        id: payload.sub,
        username: payload.username,
        email: payload.email,
        role: (payload.role as UserRole) || UserRole.USER,
      });
    }
  }

  private clearStoredSession(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(TOKEN_KEY);
    }
    this.token.set(null);
    this.currentUser.set(null);
    this.authError.set(null);
  }

  private decodeTokenPayload(tokenStr: string): JwtPayload | null {
    try {
      const parts = tokenStr.split('.');
      if (parts.length !== 3) return null;
      const base64Url = parts[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload) as JwtPayload;
    } catch {
      return null;
    }
  }

  private extractErrorMessage(error: HttpErrorResponse, context: 'login' | 'register'): string {
    if (error.status === 0) {
      return 'Não foi possível conectar ao servidor. Verifique se o backend está em execução.';
    }

    const backendErr = error.error;
    if (backendErr) {
      if (Array.isArray(backendErr.message)) {
        return backendErr.message.join('. ');
      }
      if (typeof backendErr.message === 'string') {
        const msg = backendErr.message;
        if (msg.includes('Email or username already exists')) {
          return 'E-mail ou nome de usuário já cadastrado.';
        }
        if (msg.includes('Invalid credentials') || error.status === 401) {
          return 'E-mail ou senha incorretos. Verifique suas credenciais.';
        }
        return msg;
      }
    }

    if (error.status === 401) {
      return 'E-mail ou senha incorretos. Verifique suas credenciais.';
    }

    return context === 'login'
      ? 'Erro ao efetuar login. Tente novamente.'
      : 'Erro ao efetuar cadastro. Tente novamente.';
  }
}
