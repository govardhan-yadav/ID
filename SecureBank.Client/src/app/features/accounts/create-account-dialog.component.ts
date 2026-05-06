import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { AccountService } from '../../core/services/account.service';
import { AccountType } from '../../core/models/account.model';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-create-account-dialog',
  standalone: true,
  imports: [
    CommonModule, 
    ReactiveFormsModule, 
    MatDialogModule, 
    MatFormFieldModule, 
    MatInputModule, 
    MatSelectModule, 
    MatButtonModule
  ],
  template: `
    <h2 mat-dialog-title>Open New Account</h2>
    <mat-dialog-content>
      <form [formGroup]="accountForm" id="accountForm" (ngSubmit)="onSubmit()">
        <mat-form-field appearance="outline" class="full-width" style="margin-top: 16px;">
          <mat-label>Account Type</mat-label>
          <mat-select formControlName="accountType">
            <mat-option *ngFor="let type of accountTypes" [value]="type.value">
              {{ type.viewValue }}
            </mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Initial Deposit ($)</mat-label>
          <input matInput type="number" formControlName="initialDeposit">
          <mat-error *ngIf="accountForm.get('initialDeposit')?.hasError('min')">
            Amount must be greater than or equal to minimum balance.
          </mat-error>
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-flat-button color="primary" type="submit" form="accountForm" [disabled]="accountForm.invalid || isLoading">
        Create Account
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .full-width { width: 100%; }
  `]
})
export class CreateAccountDialogComponent {
  private fb = inject(FormBuilder);
  private accountService = inject(AccountService);
  private dialogRef = inject(MatDialogRef<CreateAccountDialogComponent>);
  private toastr = inject(ToastrService);

  isLoading = false;

  accountTypes = [
    { value: AccountType.Savings, viewValue: 'Savings (Min: $500)' },
    { value: AccountType.Checking, viewValue: 'Checking (Min: $100)' },
    { value: AccountType.FixedDeposit, viewValue: 'Fixed Deposit (Min: $1000)' },
    { value: AccountType.RecurringDeposit, viewValue: 'Recurring Deposit (Min: $100)' }
  ];

  accountForm = this.fb.group({
    accountType: [AccountType.Savings, Validators.required],
    initialDeposit: [0, [Validators.required, Validators.min(0)]]
  });

  onSubmit() {
    if (this.accountForm.valid) {
      this.isLoading = true;
      this.accountService.createAccount(this.accountForm.value as any).subscribe({
        next: (res) => {
          this.isLoading = false;
          if (res.success) {
            this.toastr.success('Account created successfully');
            this.dialogRef.close(true);
          }
        },
        error: () => {
          this.isLoading = false;
        }
      });
    }
  }
}
