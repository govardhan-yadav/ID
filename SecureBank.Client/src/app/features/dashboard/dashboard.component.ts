import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService } from '../../core/services/dashboard.service';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartType } from 'chart.js';
import { DashboardSummaryResponse } from '../../core/models/dashboard.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, BaseChartDirective],
  template: `
    <div class="dashboard-header">
      <h1>Dashboard Overview</h1>
      <p>Welcome back! Here's a summary of your accounts.</p>
    </div>

    <div class="summary-cards" *ngIf="summary">
      <mat-card class="summary-card glass-card">
        <mat-card-content>
          <div class="card-icon blue">
            <mat-icon>account_balance</mat-icon>
          </div>
          <div class="card-details">
            <p>Total Net Worth</p>
            <h3>{{ summary.totalNetWorth | currency }}</h3>
          </div>
        </mat-card-content>
      </mat-card>

      <mat-card class="summary-card glass-card">
        <mat-card-content>
          <div class="card-icon green">
            <mat-icon>south_west</mat-icon>
          </div>
          <div class="card-details">
            <p>Total Deposits</p>
            <h3>{{ summary.totalDeposits | currency }}</h3>
          </div>
        </mat-card-content>
      </mat-card>

      <mat-card class="summary-card glass-card">
        <mat-card-content>
          <div class="card-icon red">
            <mat-icon>north_east</mat-icon>
          </div>
          <div class="card-details">
            <p>Total Withdrawals</p>
            <h3>{{ summary.totalWithdrawals | currency }}</h3>
          </div>
        </mat-card-content>
      </mat-card>
      
      <mat-card class="summary-card glass-card">
        <mat-card-content>
          <div class="card-icon purple">
            <mat-icon>credit_card</mat-icon>
          </div>
          <div class="card-details">
            <p>Active Accounts</p>
            <h3>{{ summary.totalAccounts }}</h3>
          </div>
        </mat-card-content>
      </mat-card>
    </div>

    <div class="charts-section">
      <mat-card class="chart-card glass-card">
        <mat-card-header>
          <mat-card-title>Account Balances</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <canvas baseChart *ngIf="doughnutChartData"
            [data]="doughnutChartData"
            [type]="'doughnut'"
            [options]="doughnutChartOptions">
          </canvas>
        </mat-card-content>
      </mat-card>

      <mat-card class="chart-card glass-card">
        <mat-card-header>
          <mat-card-title>Monthly Transactions</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <canvas baseChart *ngIf="barChartData"
            [data]="barChartData"
            [options]="barChartOptions"
            [type]="'bar'">
          </canvas>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .dashboard-header {
      margin-bottom: 24px;
      h1 { margin: 0; color: var(--text-primary); }
      p { margin: 4px 0 0; color: var(--text-secondary); }
    }

    .summary-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 24px;
      margin-bottom: 32px;
    }

    .summary-card mat-card-content {
      display: flex;
      align-items: center;
      padding: 24px;
    }

    .card-icon {
      width: 56px;
      height: 56px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 16px;
      
      mat-icon { font-size: 28px; width: 28px; height: 28px; }
      
      &.blue { background: rgba(26, 115, 232, 0.1); color: #1a73e8; }
      &.green { background: rgba(0, 200, 83, 0.1); color: #00c853; }
      &.red { background: rgba(244, 67, 54, 0.1); color: #f44336; }
      &.purple { background: rgba(156, 39, 176, 0.1); color: #9c27b0; }
    }

    .card-details {
      p { margin: 0; color: var(--text-secondary); font-size: 14px; }
      h3 { margin: 4px 0 0; font-size: 24px; color: var(--text-primary); font-weight: 700; }
    }

    .charts-section {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 24px;
    }

    .chart-card {
      padding: 16px;
      mat-card-content { height: 300px; display: flex; justify-content: center; margin-top: 16px;}
    }
  `]
})
export class DashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);

  summary: DashboardSummaryResponse | null = null;

  // Chart Data
  public doughnutChartData: any;
  public doughnutChartOptions: ChartConfiguration['options'] = { responsive: true, maintainAspectRatio: false };

  public barChartData: any;
  public barChartOptions: ChartConfiguration['options'] = { responsive: true, maintainAspectRatio: false };

  ngOnInit(): void {
    this.loadSummary();
    this.loadCharts();
  }

  private loadSummary() {
    this.dashboardService.getSummary().subscribe(res => {
      if (res.success && res.data) {
        this.summary = res.data;
      }
    });
  }

  private loadCharts() {
    this.dashboardService.getCharts().subscribe(res => {
      if (res.success && res.data) {
        this.doughnutChartData = {
          labels: res.data.accountBalances.map(x => x.label),
          datasets: [{ data: res.data.accountBalances.map(x => x.value) }]
        };

        this.barChartData = {
          labels: res.data.monthlyTransactions.map(x => x.label),
          datasets: [{ data: res.data.monthlyTransactions.map(x => x.value), label: 'Transactions' }]
        };
      }
    });
  }
}
