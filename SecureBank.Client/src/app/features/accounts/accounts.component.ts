import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AccountService } from '../../core/services/account.service';
import { AccountResponse, AccountType, AccountStatus } from '../../core/models/account.model';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { CreateAccountDialogComponent } from './create-account-dialog.component';

@Component({
  selector: 'app-accounts',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatDialogModule],
  template: `
    <div class="page-header">
      <div>
        <h1>My Accounts</h1>
        <p>Manage your bank accounts</p>
      </div>
      <button mat-flat-button color="primary" (click)="openCreateDialog()">
        <mat-icon>add</mat-icon>
        Open New Account
      </button>
    </div>

    <div class="accounts-grid" *ngIf="accounts.length > 0; else noAccounts">
      <mat-card *ngFor="let account of accounts" class="glass-card account-card">
        <mat-card-header>
          <div mat-card-avatar class="account-avatar">
            <mat-icon>account_balance_wallet</mat-icon>
          </div>
          <mat-card-title>{{ getAccountTypeName(account.accountType) }}</mat-card-title>
          <mat-card-subtitle>{{ formatAccountNumber(account.accountNumber) }}</mat-card-subtitle>
          <span class="spacer"></span>
          <span class="status-badge" [ngClass]="getStatusClass(account.status)">
            {{ getStatusName(account.status) }}
          </span>
        </mat-card-header>
        
        <mat-card-content class="account-balance">
          <p>Available Balance</p>
          <h2>{{ account.balance | currency }}</h2>
        </mat-card-content>
        
        <mat-card-actions align="end">
          <button mat-button color="primary">Details</button>
        </mat-card-actions>
      </mat-card>
    </div>

    <ng-template #noAccounts>
      <div class="empty-state glass-card">
        <mat-icon>account_balance</mat-icon>
        <h3>No Accounts Found</h3>
        <p>You don't have any open accounts yet.</p>
        <button mat-flat-button color="primary" (click)="openCreateDialog()">Open your first account</button>
      </div>
    </ng-template>
  `,
  styles: [`
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
      
      h1 { margin: 0; }
      p { margin: 4px 0 0; color: var(--text-secondary); }
    }

    .accounts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 24px;
    }

    .account-card {
      padding: 16px;
      
      mat-card-header {
        align-items: center;
      }
    }

    .account-avatar {
      background: rgba(26, 115, 232, 0.1);
      color: var(--primary-color);
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
    }

    .spacer {
      flex: 1 1 auto;
    }

    .status-badge {
      padding: 4px 12px;
      border-radius: 16px;
      font-size: 12px;
      font-weight: 500;
      
      &.active { background: rgba(0, 200, 83, 0.1); color: #00c853; }
      &.inactive { background: rgba(255, 152, 0, 0.1); color: #ff9800; }
      &.closed { background: rgba(244, 67, 54, 0.1); color: #f44336; }
    }

    .account-balance {
      margin-top: 24px;
      padding-left: 56px; /* align with title */
      
      p { margin: 0; color: var(--text-secondary); font-size: 14px; }
      h2 { margin: 4px 0 0; font-size: 32px; font-weight: 700; color: var(--text-primary); }
    }

    .empty-state {
      padding: 48px;
      text-align: center;
      
      mat-icon {
        font-size: 64px;
        width: 64px;
        height: 64px;
        color: var(--text-secondary);
        margin-bottom: 16px;
        opacity: 0.5;
      }
      
      h3 { margin: 0 0 8px; }
      p { margin: 0 0 24px; color: var(--text-secondary); }
    }
  `]
})
export class AccountsComponent implements OnInit {
  private accountService = inject(AccountService);
  private dialog = inject(MatDialog);

  accounts: AccountResponse[] = [];

  ngOnInit() {
    this.loadAccounts();
  }

  loadAccounts() {
    this.accountService.getAccounts().subscribe(res => {
      if (res.success && res.data) {
        this.accounts = res.data;
      }
    });
  }

  openCreateDialog() {
    const dialogRef = this.dialog.open(CreateAccountDialogComponent, {
      width: '400px'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadAccounts(); // Reload after creation
      }
    });
  }

  formatAccountNumber(accountNumber: string): string {
    if (!accountNumber) return '';
    return `**** ${accountNumber.slice(-4)}`;
  }

  getAccountTypeName(type: number): string {
    return AccountType[type] || 'Unknown';
  }

  getStatusName(status: number): string {
    return AccountStatus[status] || 'Unknown';
  }

  getStatusClass(status: number): string {
    switch (status) {
      case AccountStatus.Active: return 'active';
      case AccountStatus.Inactive: return 'inactive';
      case AccountStatus.Closed: return 'closed';
      default: return '';
    }
  }
}
