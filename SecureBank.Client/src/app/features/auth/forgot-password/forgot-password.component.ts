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
  selector: 'app-forgot-password',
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
      <h1>Forgot Password</h1>
      <p>Enter your email to receive a reset link</p>
    </div>

    <form [formGroup]="forgotForm" (ngSubmit)="onSubmit()" *ngIf="!submitted">
      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Email address</mat-label>
        <input matInput formControlName="email" type="email">
        <mat-icon matPrefix>email</mat-icon>
        <mat-error *ngIf="forgotForm.get('email')?.hasError('required')">Email is required</mat-error>
        <mat-error *ngIf="forgotForm.get('email')?.hasError('email')">Please enter a valid email</mat-error>
      </mat-form-field>

      <div class="action-buttons">
        <button mat-flat-button color="primary" type="submit" [disabled]="forgotForm.invalid || isLoading" class="full-width">
          <span *ngIf="!isLoading">Send Reset Link</span>
          <mat-spinner diameter="20" *ngIf="isLoading"></mat-spinner>
        </button>
      </div>
    </form>

    <div *ngIf="submitted" class="text-center success-message">
      <mat-icon color="primary" style="font-size: 48px; width: 48px; height: 48px; margin-bottom: 16px;">check_circle</mat-icon>
      <h3>Check your email</h3>
      <p>If an account exists with that email, we sent a password reset token.</p>
    </div>

    <div class="text-center" style="margin-top: 24px">
      <a routerLink="/auth/login" class="link"><mat-icon inline>arrow_back</mat-icon> Back to login</a>
    </div>
  `,
  styles: [`
    .success-message {
      padding: 24px 0;
    }
  `]
})
export class ForgotPasswordComponent {
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);
  private toastr = inject(ToastrService);

  forgotForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]]
  });

  isLoading = false;
  submitted = false;

  onSubmit() {
    if (this.forgotForm.valid) {
      this.isLoading = true;
      this.http.post(`${environment.apiUrl}/auth/forgot-password`, this.forgotForm.value).subscribe({
        next: () => {
          this.isLoading = false;
          this.submitted = true;
          this.toastr.success('Reset link sent!');
        },
        error: () => {
          this.isLoading = false;
          // Security: still show success to prevent email enumeration
          this.submitted = true;
        }
      });
    }
  }
}
