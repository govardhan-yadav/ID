import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { TransactionService } from '../../core/services/transaction.service';
import { AccountService } from '../../core/services/account.service';
import { TransactionResponse, TransactionSearchRequest, TransactionType, TransactionStatus } from '../../core/models/transaction.model';
import { AccountResponse } from '../../core/models/account.model';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>Transaction History</h1>
        <p>View and search your transactions</p>
      </div>
      <button mat-stroked-button color="primary" (click)="exportToCsv()">
        <mat-icon>download</mat-icon>
        Export CSV
      </button>
    </div>

    <mat-card class="glass-card search-card">
      <mat-card-content>
        <form [formGroup]="searchForm" (ngSubmit)="onSearch()" class="search-form">
          <mat-form-field appearance="outline">
            <mat-label>Account</mat-label>
            <mat-select formControlName="accountId">
              <mat-option value="">All Accounts</mat-option>
              <mat-option *ngFor="let account of accounts" [value]="account.id">
                {{ formatAccountNumber(account.accountNumber) }}
              </mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Transaction Type</mat-label>
            <mat-select formControlName="type">
              <mat-option value="">All Types</mat-option>
              <mat-option [value]="1">Deposit</mat-option>
              <mat-option [value]="2">Withdrawal</mat-option>
              <mat-option [value]="3">Transfer</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline" class="keyword-field">
            <mat-label>Search keyword</mat-label>
            <input matInput formControlName="keyword" placeholder="Description or Reference">
            <mat-icon matSuffix>search</mat-icon>
          </mat-form-field>

          <button mat-flat-button color="primary" type="submit" class="search-btn">
            Search
          </button>
        </form>
      </mat-card-content>
    </mat-card>

    <mat-card class="glass-card table-card">
      <mat-card-content>
        <table mat-table [dataSource]="dataSource" matSort (matSortChange)="onSortChange($event)">
          
          <ng-container matColumnDef="createdAt">
            <th mat-header-cell *matHeaderCellDef mat-sort-header> Date </th>
            <td mat-cell *matCellDef="let element"> {{element.createdAt | date:'medium'}} </td>
          </ng-container>

          <ng-container matColumnDef="transactionReference">
            <th mat-header-cell *matHeaderCellDef> Reference </th>
            <td mat-cell *matCellDef="let element"> {{element.transactionReference}} </td>
          </ng-container>

          <ng-container matColumnDef="description">
            <th mat-header-cell *matHeaderCellDef> Description </th>
            <td mat-cell *matCellDef="let element"> {{element.description}} </td>
          </ng-container>

          <ng-container matColumnDef="type">
            <th mat-header-cell *matHeaderCellDef> Type </th>
            <td mat-cell *matCellDef="let element"> 
              <span class="type-badge" [ngClass]="getTypeClass(element.type)">
                {{getTypeName(element.type)}}
              </span>
            </td>
          </ng-container>

          <ng-container matColumnDef="amount">
            <th mat-header-cell *matHeaderCellDef mat-sort-header> Amount </th>
            <td mat-cell *matCellDef="let element" [ngClass]="{'positive': isCredit(element), 'negative': !isCredit(element)}">
              {{ isCredit(element) ? '+' : '-' }}{{element.amount | currency}}
            </td>
          </ng-container>

          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef> Status </th>
            <td mat-cell *matCellDef="let element"> 
              <span class="status-badge" [ngClass]="getStatusClass(element.status)">
                {{getStatusName(element.status)}}
              </span>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          
          <tr class="mat-row" *matNoDataRow>
            <td class="mat-cell" colspan="6" style="text-align: center; padding: 24px;">
              No transactions found matching the current filters.
            </td>
          </tr>
        </table>

        <mat-paginator [length]="totalCount"
                       [pageSize]="10"
                       [pageSizeOptions]="[5, 10, 25, 100]"
                       (page)="onPageChange($event)"
                       aria-label="Select page">
        </mat-paginator>
      </mat-card-content>
    </mat-card>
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

    .search-card {
      margin-bottom: 24px;
      
      mat-card-content {
        padding: 16px 24px;
      }
    }

    .search-form {
      display: flex;
      gap: 16px;
      align-items: flex-start;
      flex-wrap: wrap;
      
      mat-form-field {
        flex: 1;
        min-width: 200px;
      }
      
      .keyword-field {
        flex: 2;
      }
      
      .search-btn {
        height: 56px;
        min-width: 120px;
      }
    }

    .table-card {
      padding: 0;
      overflow-x: auto;
    }

    table {
      width: 100%;
    }

    .positive {
      color: var(--accent-color);
      font-weight: 500;
    }

    .negative {
      color: var(--text-primary);
      font-weight: 500;
    }

    .type-badge, .status-badge {
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: 500;
    }

    .type-badge.deposit { background: rgba(0, 200, 83, 0.1); color: #00c853; }
    .type-badge.withdrawal { background: rgba(244, 67, 54, 0.1); color: #f44336; }
    .type-badge.transfer { background: rgba(26, 115, 232, 0.1); color: #1a73e8; }

    .status-badge.completed { background: rgba(0, 200, 83, 0.1); color: #00c853; }
    .status-badge.pending { background: rgba(255, 152, 0, 0.1); color: #ff9800; }
    .status-badge.failed { background: rgba(244, 67, 54, 0.1); color: #f44336; }
  `]
})
export class TransactionsComponent implements OnInit {
  private transactionService = inject(TransactionService);
  private accountService = inject(AccountService);
  private fb = inject(FormBuilder);

  accounts: AccountResponse[] = [];
  
  displayedColumns: string[] = ['createdAt', 'transactionReference', 'description', 'type', 'amount', 'status'];
  dataSource = new MatTableDataSource<TransactionResponse>([]);
  totalCount = 0;

  searchRequest: TransactionSearchRequest = {
    pageNumber: 1,
    pageSize: 10,
    sortBy: 'DateDesc'
  };

  searchForm = this.fb.group({
    accountId: [''],
    type: [''],
    keyword: ['']
  });

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  ngOnInit() {
    this.loadAccounts();
    this.loadTransactions();
  }

  loadAccounts() {
    this.accountService.getAccounts().subscribe(res => {
      if (res.success && res.data) {
        this.accounts = res.data;
      }
    });
  }

  loadTransactions() {
    this.transactionService.getTransactions(this.searchRequest).subscribe(res => {
      if (res.success && res.data) {
        this.dataSource.data = res.data.items;
        this.totalCount = res.data.totalCount;
      }
    });
  }

  onSearch() {
    const val = this.searchForm.value;
    this.searchRequest.accountId = val.accountId || undefined;
    this.searchRequest.type = val.type ? parseInt(val.type as string) : undefined;
    this.searchRequest.keyword = val.keyword || undefined;
    this.searchRequest.pageNumber = 1;
    if (this.paginator) {
      this.paginator.pageIndex = 0;
    }
    this.loadTransactions();
  }

  onPageChange(event: any) {
    this.searchRequest.pageNumber = event.pageIndex + 1;
    this.searchRequest.pageSize = event.pageSize;
    this.loadTransactions();
  }

  onSortChange(event: any) {
    if (!event.active || event.direction === '') {
      this.searchRequest.sortBy = 'DateDesc';
    } else {
      const isAsc = event.direction === 'asc';
      switch (event.active) {
        case 'createdAt': this.searchRequest.sortBy = isAsc ? 'DateAsc' : 'DateDesc'; break;
        case 'amount': this.searchRequest.sortBy = isAsc ? 'AmountAsc' : 'AmountDesc'; break;
        default: this.searchRequest.sortBy = 'DateDesc';
      }
    }
    this.loadTransactions();
  }

  exportToCsv() {
    this.transactionService.exportTransactions(this.searchRequest);
  }

  formatAccountNumber(accountNumber: string): string {
    if (!accountNumber) return '';
    return `**** ${accountNumber.slice(-4)}`;
  }

  isCredit(t: TransactionResponse): boolean {
    return t.type === TransactionType.Deposit || (t.type === TransactionType.Transfer && t.transactionReference.endsWith('-CR'));
  }

  getTypeName(type: number): string {
    return TransactionType[type] || 'Unknown';
  }

  getTypeClass(type: number): string {
    switch (type) {
      case TransactionType.Deposit: return 'deposit';
      case TransactionType.Withdrawal: return 'withdrawal';
      case TransactionType.Transfer: return 'transfer';
      default: return '';
    }
  }

  getStatusName(status: number): string {
    return TransactionStatus[status] || 'Unknown';
  }

  getStatusClass(status: number): string {
    switch (status) {
      case TransactionStatus.Completed: return 'completed';
      case TransactionStatus.Pending: return 'pending';
      case TransactionStatus.Failed: return 'failed';
      default: return '';
    }
  }
}
