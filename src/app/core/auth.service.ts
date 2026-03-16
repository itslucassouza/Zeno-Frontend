import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import type { AuthTokens, User } from './models';

const ACCESS_TOKEN_KEY = 'mv_access_token';
const REFRESH_TOKEN_KEY = 'mv_refresh_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly _accessToken = signal<string | null>(
    typeof localStorage !== 'undefined' ? localStorage.getItem(ACCESS_TOKEN_KEY) : null,
  );

  readonly isLoggedIn = computed(() => !!this._accessToken());

  getAccessToken(): string | null {
    return this._accessToken();
  }

  getRefreshToken(): string | null {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  }

  login(email: string, password: string) {
    return this.http
      .post<AuthTokens>(`${environment.apiUrl}/auth/login`, { email, password })
      .pipe(tap((tokens) => this.saveTokens(tokens)));
  }

  register(name: string, email: string, password: string) {
    return this.http
      .post<AuthTokens>(`${environment.apiUrl}/auth/register`, { name, email, password })
      .pipe(tap((tokens) => this.saveTokens(tokens)));
  }

  refresh() {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) return null;
    return this.http
      .post<AuthTokens>(`${environment.apiUrl}/auth/refresh`, { refreshToken })
      .pipe(tap((tokens) => this.saveTokens(tokens)));
  }

  logout() {
    const refreshToken = this.getRefreshToken();
    if (refreshToken) {
      this.http
        .post(`${environment.apiUrl}/auth/logout`, { refreshToken })
        .subscribe({ error: () => {} });
    }
    this.clearTokens();
    this.router.navigate(['/login']);
  }

  getMe() {
    return this.http.get<User>(`${environment.apiUrl}/users/me`);
  }

  private saveTokens(tokens: AuthTokens): void {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
    this._accessToken.set(tokens.accessToken);
  }

  private clearTokens(): void {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    this._accessToken.set(null);
  }
}
