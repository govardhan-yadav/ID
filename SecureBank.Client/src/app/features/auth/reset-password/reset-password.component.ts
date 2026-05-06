import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { environment } from '../../../../environments/environment';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="auth-header">
      <h1>Reset Password</h1>
      <p>Enter your new password and the reset token</p>
    </div>

    <form [formGroup]="resetForm" (ngSubmit)="onSubmit()">
      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Email address</mat-label>
        <input matInput formControlName="email" type="email">
        <mat-error *ngIf="resetForm.get('email')?.hasError('required')">Email is required</mat-error>
      </mat-form-field>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Reset Token</mat-label>
        <input matInput formControlName="token">
        <mat-error *ngIf="resetForm.get('token')?.hasError('required')">Token is required</mat-error>
      </mat-form-field>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>New Password</mat-label>
        <input matInput formControlName="newPassword" [type]="hidePassword ? 'password' : 'text'">
        <mat-icon matPrefix>lock</mat-icon>
        <button mat-icon-button matSuffix (click)="hidePassword = !hidePassword" type="button" tabindex="-1">
          <mat-icon>{{hidePassword ? 'visibility_off' : 'visibility'}}</mat-icon>
        </button>
        <mat-error *ngIf="resetForm.get('newPassword')?.hasError('required')">Password is required</mat-error>
      </mat-form-field>

      <div class="action-buttons">
        <button mat-flat-button color="primary" type="submit" [disabled]="resetForm.invalid || isLoading" class="full-width">
          <span *ngIf="!isLoading">Reset Password</span>
          <mat-spinner diameter="20" *ngIf="isLoading"></mat-spinner>
        </button>
      </div>
    </form>

    <div class="text-center" style="margin-top: 24px">
      <a routerLink="/auth/login" class="link">Back to login</a>
    </div>
  `
})
export class ResetPasswordComponent {
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);
  private router = inject(Router);
  private toastr = inject(ToastrService);

  resetForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    token: ['', Validators.required],
    newPassword: ['', Validators.required]
  });

  hidePassword = true;
  isLoading = false;

  onSubmit() {
    if (this.resetForm.valid) {
      this.isLoading = true;
      this.http.post(`${environment.apiUrl}/auth/reset-password`, this.resetForm.value).subscribe({
        next: (res: any) => {
          this.isLoading = false;
          if (res.success) {
            this.toastr.success('Password reset successfully!');
            this.router.navigate(['/auth/login']);
          }
        },
        error: () => {
          this.isLoading = false;
        }
      });
    }
  }
}
