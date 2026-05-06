import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { AuthResponse, UserProfile } from '../models/auth.model';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly baseUrl = `${environment.apiUrl}/auth`;

  private readonly TOKEN_KEY = 'securebank_access_token';
  private readonly REFRESH_TOKEN_KEY = 'securebank_refresh_token';
  private readonly USER_ROLE_KEY = 'securebank_role';

  constructor() {}

  login(data: any): Observable<ApiResponse<AuthResponse>> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.baseUrl}/login`, data).pipe(
      tap(res => {
        if (res.success && res.data) {
          this.setTokens(res.data.accessToken, res.data.refreshToken, res.data.role);
        }
      })
    );
  }

  register(data: any): Observable<ApiResponse<AuthResponse>> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.baseUrl}/register`, data).pipe(
      tap(res => {
        if (res.success && res.data) {
          this.setTokens(res.data.accessToken, res.data.refreshToken, res.data.role);
        }
      })
    );
  }

  refreshToken(): Observable<ApiResponse<AuthResponse>> {
    const tokens = {
      token: this.getAccessToken(),
      refreshToken: this.getRefreshToken()
    };
    return this.http.post<ApiResponse<AuthResponse>>(`${this.baseUrl}/refresh-token`, tokens).pipe(
      tap({
        next: (res) => {
          if (res.success && res.data) {
            this.setTokens(res.data.accessToken, res.data.refreshToken, res.data.role);
          }
        },
        error: () => this.logout() // Automatically log out on failed refresh
      })
    );
  }

  getProfile(): Observable<ApiResponse<UserProfile>> {
    return this.http.get<ApiResponse<UserProfile>>(`${this.baseUrl}/profile`);
  }

  logout(): void {
    const token = this.getAccessToken();
    if (token) {
      this.http.post(`${this.baseUrl}/logout`, {}).subscribe();
    }
    this.clearTokens();
    this.router.navigate(['/auth/login']);
  }

  isAuthenticated(): boolean {
    return !!this.getAccessToken();
  }

  getRole(): string | null {
    return localStorage.getItem(this.USER_ROLE_KEY);
  }

  getAccessToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  private getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_TOKEN_KEY);
  }

  private setTokens(accessToken: string, refreshToken: string, role: string): void {
    localStorage.setItem(this.TOKEN_KEY, accessToken);
    localStorage.setItem(this.REFRESH_TOKEN_KEY, refreshToken);
    localStorage.setItem(this.USER_ROLE_KEY, role);
  }

  private clearTokens(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
    localStorage.removeItem(this.USER_ROLE_KEY);
  }
}
