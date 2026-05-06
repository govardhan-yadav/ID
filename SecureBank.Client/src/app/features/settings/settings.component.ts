import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatSlideToggleModule, FormsModule],
  template: `
    <div class="page-header">
      <div>
        <h1>Settings</h1>
        <p>Customize your experience</p>
      </div>
    </div>

    <mat-card class="glass-card settings-card">
      <mat-card-header>
        <mat-card-title>Preferences</mat-card-title>
      </mat-card-header>
      <mat-card-content>
        <div class="setting-item">
          <div>
            <h3>Dark Mode</h3>
            <p>Toggle dark theme for the application</p>
          </div>
          <mat-slide-toggle [(ngModel)]="isDarkMode" (change)="toggleDarkMode()"></mat-slide-toggle>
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
    
    .settings-card {
      max-width: 600px;
    }

    .setting-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 0;
      margin-top: 16px;
      
      h3 { margin: 0; font-size: 16px; }
      p { margin: 4px 0 0; color: var(--text-secondary); font-size: 14px; }
    }
  `]
})
export class SettingsComponent implements OnInit {
  isDarkMode = false;

  ngOnInit() {
    this.isDarkMode = document.documentElement.getAttribute('data-theme') === 'dark';
  }

  toggleDarkMode() {
    if (this.isDarkMode) {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('theme', 'light');
    }
  }
}
