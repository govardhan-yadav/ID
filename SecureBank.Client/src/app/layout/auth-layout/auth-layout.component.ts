import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [RouterModule],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <div class="brand-logo">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
        </div>
        <router-outlet></router-outlet>
      </div>
    </div>
  `,
  styles: [`
    .brand-logo {
      display: flex;
      justify-content: center;
      margin-bottom: 24px;
      
      svg {
        width: 48px;
        height: 48px;
        color: var(--primary-color);
        filter: drop-shadow(0 2px 4px rgba(0,0,0,0.1));
      }
    }
  `]
})
export class AuthLayoutComponent {}
