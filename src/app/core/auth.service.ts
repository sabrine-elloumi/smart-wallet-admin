import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { tap, Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface LoginResponse {
  token: string;
  userId: string;
  phoneNumber: string;
  firstName: string;
  lastName: string;
  role: string;
  expiresIn: number;
}

const TOKEN_KEY = 'admin_jwt';
const USER_KEY = 'admin_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private api = inject(ApiService);
  private router = inject(Router);

  user = signal<LoginResponse | null>(this.readUser());

  login(phoneNumber: string, password: string): Observable<LoginResponse> {
    return this.api
      .post<LoginResponse>('/auth/login', { phoneNumber, password })
      .pipe(
        tap((res) => {
          if (res.role !== 'ADMIN') {
            throw new Error('Accès réservé aux administrateurs');
          }
          localStorage.setItem(TOKEN_KEY, res.token);
          localStorage.setItem(USER_KEY, JSON.stringify(res));
          this.user.set(res);
        })
      );
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.user.set(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  isAuthenticated(): boolean {
    return !!this.getToken() && this.user()?.role === 'ADMIN';
  }

  private readUser(): LoginResponse | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }
}
