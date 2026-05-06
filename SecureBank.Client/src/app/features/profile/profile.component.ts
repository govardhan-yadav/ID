import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../core/services/auth.service';
import { UserProfile } from '../../core/models/auth.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatButtonModule],
  template: `
    <div class="page-header">
      <div>
        <h1>My Profile</h1>
        <p>Manage your personal information</p>
      </div>
    </div>

    <mat-card class="glass-card profile-card" *ngIf="profile">
      <mat-card-header>
        <div mat-card-avatar class="profile-avatar">
          <mat-icon>person</mat-icon>
        </div>
        <mat-card-title>{{ profile.name }}</mat-card-title>
        <mat-card-subtitle>{{ profile.role }}</mat-card-subtitle>
      </mat-card-header>
      <mat-card-content>
        <div class="info-grid">
          <div class="info-item">
            <span class="label">Email Address</span>
            <span class="value">{{ profile.email }}</span>
          </div>
          <div class="info-item">
            <span class="label">User ID</span>
            <span class="value">{{ profile.userId }}</span>
          </div>
          <div class="info-item">
            <span class="label">Status</span>
            <span class="value"><span class="status-badge active">Active</span></span>
          </div>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .page-header {
      margin-bottom: 24px;
      h1 { margin: 0; }
      p { margin: 4px 0 0; color: var(--text-secondary); }
    }
    
    .profile-card {
      max-width: 600px;
    }

    .profile-avatar {
      background: rgba(26, 115, 232, 0.1);
      color: var(--primary-color);
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      mat-icon { font-size: 24px; }
    }

    .info-grid {
      margin-top: 24px;
      display: grid;
      gap: 16px;
    }

    .info-item {
      display: flex;
      flex-direction: column;
      padding-bottom: 16px;
      border-bottom: 1px dashed var(--border-color);
      
      &:last-child {
        border-bottom: none;
      }
      
      .label {
        font-size: 14px;
        color: var(--text-secondary);
        margin-bottom: 4px;
      }
      
      .value {
        font-size: 16px;
        color: var(--text-primary);
        font-weight: 500;
      }
    }

    .status-badge {
      padding: 4px 12px;
      border-radius: 16px;
      font-size: 12px;
      font-weight: 500;
      &.active { background: rgba(0, 200, 83, 0.1); color: #00c853; }
    }
  `]
})
export class ProfileComponent implements OnInit {
  private authService = inject(AuthService);
  profile: UserProfile | null = null;

  ngOnInit() {
    this.authService.getProfile().subscribe(res => {
      if (res.success && res.data) {
        this.profile = res.data;
      }
    });
  }
}
