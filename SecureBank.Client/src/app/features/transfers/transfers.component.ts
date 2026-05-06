import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AccountService } from '../../core/services/account.service';
import { TransferService } from '../../core/services/transfer.service';
import { AccountResponse } from '../../core/models/account.model';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-transfers',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>Funds Transfer</h1>
        <p>Send money securely between accounts</p>
      </div>
    </div>

    <div class="transfer-container">
      <mat-card class="glass-card transfer-card">
        <mat-card-header>
          <div mat-card-avatar class="transfer-avatar">
            <mat-icon>swap_horiz</mat-icon>
          </div>
          <mat-card-title>Make a Transfer</mat-card-title>
        </mat-card-header>

        <mat-card-content>
          <form [formGroup]="transferForm" (ngSubmit)="onSubmit()">
            <mat-form-field appearance="outline" class="full-width mt-16">
              <mat-label>From Account</mat-label>
              <mat-select formControlName="fromAccountId">
                <mat-option *ngFor="let account of accounts" [value]="account.id">
                  {{ account.accountNumber }} - {{ account.balance | currency }}
                </mat-option>
              </mat-select>
              <mat-error *ngIf="transferForm.get('fromAccountId')?.hasError('required')">Source account is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>To Account ID</mat-label>
              <input matInput formControlName="toAccountId" placeholder="Enter destination account ID">
              <mat-icon matSuffix>account_box</mat-icon>
              <mat-error *ngIf="transferForm.get('toAccountId')?.hasError('required')">Destination account is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Amount</mat-label>
              <input matInput type="number" formControlName="amount">
              <span matTextPrefix>$&nbsp;</span>
              <mat-error *ngIf="transferForm.get('amount')?.hasError('required')">Amount is required</mat-error>
              <mat-error *ngIf="transferForm.get('amount')?.hasError('min')">Amount must be greater than zero</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Description (Optional)</mat-label>
              <textarea matInput formControlName="description" rows="2"></textarea>
            </mat-form-field>

            <div class="action-buttons">
              <button mat-flat-button color="primary" type="submit" [disabled]="transferForm.invalid || isLoading" class="full-width btn-large">
                <span *ngIf="!isLoading">Confirm Transfer</span>
                <mat-spinner diameter="20" *ngIf="isLoading"></mat-spinner>
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>

      <mat-card class="glass-card receipt-card" *ngIf="receipt">
        <mat-card-header>
          <mat-icon color="primary" style="margin-right: 8px;">check_circle</mat-icon>
          <mat-card-title>Transfer Successful</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div class="receipt-details">
            <div class="detail-row">
              <span>Reference</span>
              <strong>{{ receipt.transactionReference }}</strong>
            </div>
            <div class="detail-row">
              <span>Amount</span>
              <strong class="amount">{{ receipt.amount | currency }}</strong>
            </div>
            <div class="detail-row">
              <span>Date</span>
              <strong>{{ receipt.timestamp | date:'medium' }}</strong>
            </div>
            <div class="detail-row">
              <span>Remaining Balance</span>
              <strong>{{ receipt.balanceAfter | currency }}</strong>
            </div>
          </div>
          <button mat-stroked-button color="primary" class="full-width mt-16" (click)="resetForm()">
            Make Another Transfer
          </button>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .page-header {
      margin-bottom: 24px;
      h1 { margin: 0; }
      p { margin: 4px 0 0; color: var(--text-secondary); }
    }

    .transfer-container {
      display: flex;
      gap: 24px;
      align-items: flex-start;
      flex-wrap: wrap;
    }

    .transfer-card {
      flex: 1;
      min-width: 320px;
      max-width: 500px;
    }

    .receipt-card {
      flex: 1;
      min-width: 320px;
      max-width: 400px;
      background: linear-gradient(180deg, var(--surface-color) 0%, rgba(0, 200, 83, 0.05) 100%);
    }

    .transfer-avatar {
      background: rgba(26, 115, 232, 0.1);
      color: var(--primary-color);
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
    }

    .mt-16 { margin-top: 16px; }
    .btn-large { height: 48px; font-size: 16px; }
    
    .receipt-details {
      margin-top: 16px;
      background: rgba(0,0,0,0.02);
      border-radius: 8px;
      padding: 16px;
    }

    .detail-row {
      display: flex;
      justify-content: space-between;
      padding: 12px 0;
      border-bottom: 1px dashed var(--border-color);
      
      &:last-child { border-bottom: none; }
      
      span { color: var(--text-secondary); }
      .amount { color: var(--primary-color); font-size: 18px; }
    }
  `]
})
export class TransfersComponent implements OnInit {
  private fb = inject(FormBuilder);
  private accountService = inject(AccountService);
  private transferService = inject(TransferService);
  private toastr = inject(ToastrService);

  accounts: AccountResponse[] = [];
  isLoading = false;
  receipt: any = null;

  transferForm = this.fb.group({
    fromAccountId: ['', Validators.required],
    toAccountId: ['', Validators.required],
    amount: [0, [Validators.required, Validators.min(0.01)]],
    description: ['']
  });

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

  onSubmit() {
    if (this.transferForm.valid) {
      this.isLoading = true;
      this.transferService.executeTransfer(this.transferForm.value as any).subscribe({
        next: (res) => {
          this.isLoading = false;
          if (res.success) {
            this.toastr.success('Transfer successful');
            this.receipt = res.data;
            this.loadAccounts(); // update balances
          }
        },
        error: () => {
          this.isLoading = false;
        }
      });
    }
  }

  resetForm() {
    this.receipt = null;
    this.transferForm.reset();
  }
}
