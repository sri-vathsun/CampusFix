import { API_BASE_URL } from '../../api.config';
import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

import {
  AuthUser,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  UserRole,
} from '../models/campusfix.models';

const TOKEN_KEY = 'campusfix_token';
const USER_KEY = 'campusfix_user';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly apiUrl = `${API_BASE_URL}/Auth`;

  private readonly _token = signal<string | null>(
    localStorage.getItem(TOKEN_KEY)
  );

  private readonly _user = signal<AuthUser | null>(
    this.loadStoredUser()
  );

  readonly token = this._token.asReadonly();
  readonly user = this._user.asReadonly();

  readonly isAuthenticated = computed(
    () => !!this._token() && !!this._user()
  );

  readonly role = computed<UserRole | null>(
    () => this._user()?.role ?? null
  );

  login(payload: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(
      `${this.apiUrl}/login`,
      payload
    ).pipe(
      tap((res) => {
        localStorage.setItem(TOKEN_KEY, res.token);
        localStorage.setItem(USER_KEY, JSON.stringify(res.user));

        this._token.set(res.token);
        this._user.set(res.user);
      })
    );
  }

  register(payload: RegisterRequest): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.apiUrl}/register`,
      payload
    );
  }

  logout(redirect = true): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);

    this._token.set(null);
    this._user.set(null);

    if (redirect) {
      this.router.navigate(['/login']);
    }
  }

  homeRouteForRole(role: UserRole | null = this.role()): string {
    switch (role) {
      case 'Admin':
        return '/admin/dashboard';

      case 'Student':
        return '/student/dashboard';

      case 'MaintenanceStaff':
        return '/maintenance/dashboard';

      default:
        return '/login';
    }
  }

  private loadStoredUser(): AuthUser | null {
    const raw = localStorage.getItem(USER_KEY);

    if (!raw) return null;

    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  }
}
