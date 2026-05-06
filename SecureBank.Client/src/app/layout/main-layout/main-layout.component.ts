import { Component, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../core/services/auth.service';
import { LoadingService } from '../../core/services/loading.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatSidenavModule,
    MatToolbarModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule
  ],
  template: `
    <mat-sidenav-container class="sidenav-container">
      <mat-sidenav #sidenav mode="side" [opened]="true" class="sidenav">
        <div class="sidenav-header">
          <mat-icon color="primary" style="font-size: 32px; width: 32px; height: 32px; margin-right: 8px;">account_balance</mat-icon>
          <h2>SecureBank</h2>
        </div>
        
        <mat-nav-list>
          <a mat-list-item routerLink="/dashboard" routerLinkActive="active-link">
            <mat-icon matListItemIcon>dashboard</mat-icon>
            <div matListItemTitle>Dashboard</div>
          </a>
          <a mat-list-item routerLink="/accounts" routerLinkActive="active-link">
            <mat-icon matListItemIcon>account_balance_wallet</mat-icon>
            <div matListItemTitle>Accounts</div>
          </a>
          <a mat-list-item routerLink="/transfers" routerLinkActive="active-link">
            <mat-icon matListItemIcon>swap_horiz</mat-icon>
            <div matListItemTitle>Transfers</div>
          </a>
          <a mat-list-item routerLink="/transactions" routerLinkActive="active-link">
            <mat-icon matListItemIcon>receipt_long</mat-icon>
            <div matListItemTitle>History</div>
          </a>
          <a mat-list-item routerLink="/transactions/search" routerLinkActive="active-link">
            <mat-icon matListItemIcon>search</mat-icon>
            <div matListItemTitle>Search</div>
          </a>
          
          <mat-divider style="margin: 16px 0;"></mat-divider>
          
          <a *ngIf="isAdmin" mat-list-item routerLink="/admin" routerLinkActive="active-link">
            <mat-icon matListItemIcon>admin_panel_settings</mat-icon>
            <div matListItemTitle>Admin Panel</div>
          </a>
          
          <a mat-list-item routerLink="/profile" routerLinkActive="active-link">
            <mat-icon matListItemIcon>person</mat-icon>
            <div matListItemTitle>Profile</div>
          </a>
          <a mat-list-item routerLink="/settings" routerLinkActive="active-link">
            <mat-icon matListItemIcon>settings</mat-icon>
            <div matListItemTitle>Settings</div>
          </a>
        </mat-nav-list>
      </mat-sidenav>

      <mat-sidenav-content class="sidenav-content">
        <mat-toolbar color="primary" class="top-navbar">
          <button mat-icon-button (click)="sidenav.toggle()">
            <mat-icon>menu</mat-icon>
          </button>
          
          <span class="spacer"></span>
          
          <button mat-button (click)="logout()">
            <mat-icon>logout</mat-icon>
            Logout
          </button>
        </mat-toolbar>

        <div class="main-content">
          <div *ngIf="loadingService.isLoading()" class="global-loading">
            <mat-spinner diameter="40"></mat-spinner>
          </div>
          <router-outlet></router-outlet>
        </div>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .global-loading {
      display: flex;
      justify-content: center;
      margin-bottom: 24px;
    }
    .sidenav-container {
      height: 100vh;
      background-color: var(--bg-color);
    }
    
    .sidenav {
      width: 260px;
      background: var(--surface-color);
      border-right: 1px solid var(--border-color);
    }
    
    .sidenav-header {
      display: flex;
      align-items: center;
      padding: 24px;
      border-bottom: 1px solid var(--border-color);
      
      h2 {
        margin: 0;
        font-size: 20px;
        font-weight: 700;
        color: var(--text-primary);
      }
    }
    
    .active-link {
      background: rgba(26, 115, 232, 0.1);
      color: var(--primary-color) !important;
      border-right: 4px solid var(--primary-color);
      
      mat-icon {
        color: var(--primary-color) !important;
      }
    }
    
    mat-nav-list a {
      margin: 8px 16px;
      border-radius: 8px;
      transition: all 0.2s ease;
      
      &:hover {
        background: rgba(0, 0, 0, 0.04);
      }
    }
    
    .top-navbar {
      background: var(--surface-color);
      color: var(--text-primary);
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
      border-bottom: 1px solid var(--border-color);
      height: 64px;
    }
    
    .spacer {
      flex: 1 1 auto;
    }
    
    .main-content {
      padding: 24px;
      max-width: 1200px;
      margin: 0 auto;
    }
  `]
})
export class MainLayoutComponent {
  private authService = inject(AuthService);
  public loadingService = inject(LoadingService);
  
  isAdmin = this.authService.getRole() === 'Admin';
  
  logout() {
    this.authService.logout();
  }
}
