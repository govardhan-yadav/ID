import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AdminService } from '../../core/services/admin.service';
import { UserDto } from '../../core/models/admin.model';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>User Management</h1>
        <p>Manage users and their accounts</p>
      </div>
    </div>

    <mat-card class="glass-card table-card">
      <mat-card-content>
        <table mat-table [dataSource]="dataSource" matSort>
          
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef mat-sort-header> Name </th>
            <td mat-cell *matCellDef="let element"> {{element.firstName}} {{element.lastName}} </td>
          </ng-container>

          <ng-container matColumnDef="email">
            <th mat-header-cell *matHeaderCellDef mat-sort-header> Email </th>
            <td mat-cell *matCellDef="let element"> {{element.email}} </td>
          </ng-container>

          <ng-container matColumnDef="createdAt">
            <th mat-header-cell *matHeaderCellDef mat-sort-header> Joined Date </th>
            <td mat-cell *matCellDef="let element"> {{element.createdAt | date:'mediumDate'}} </td>
          </ng-container>

          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef> Status </th>
            <td mat-cell *matCellDef="let element"> 
              <span class="status-badge" [ngClass]="element.isActive ? 'active' : 'inactive'">
                {{ element.isActive ? 'Active' : 'Inactive' }}
              </span>
            </td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef> Actions </th>
            <td mat-cell *matCellDef="let element">
              <button mat-stroked-button [color]="element.isActive ? 'warn' : 'primary'" (click)="toggleStatus(element.id)">
                {{ element.isActive ? 'Deactivate' : 'Activate' }}
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          
          <tr class="mat-row" *matNoDataRow>
            <td class="mat-cell" colspan="5" style="text-align: center; padding: 24px;">
              No users found.
            </td>
          </tr>
        </table>

        <mat-paginator [pageSizeOptions]="[10, 25, 50]" aria-label="Select page of users"></mat-paginator>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .page-header {
      margin-bottom: 24px;
      h1 { margin: 0; }
      p { margin: 4px 0 0; color: var(--text-secondary); }
    }

    .table-card {
      padding: 0;
      overflow-x: auto;
    }

    table {
      width: 100%;
    }

    .status-badge {
      padding: 4px 12px;
      border-radius: 16px;
      font-size: 12px;
      font-weight: 500;
      &.active { background: rgba(0, 200, 83, 0.1); color: #00c853; }
      &.inactive { background: rgba(244, 67, 54, 0.1); color: #f44336; }
    }
  `]
})
export class AdminComponent implements OnInit {
  private adminService = inject(AdminService);
  private toastr = inject(ToastrService);

  displayedColumns: string[] = ['name', 'email', 'createdAt', 'status', 'actions'];
  dataSource = new MatTableDataSource<UserDto>([]);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.adminService.getUsers().subscribe(res => {
      if (res.success && res.data) {
        this.dataSource.data = res.data;
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
      }
    });
  }

  toggleStatus(userId: string) {
    this.adminService.toggleUserStatus(userId).subscribe(res => {
      if (res.success) {
        this.toastr.success(res.message || 'Status updated');
        this.loadUsers();
      }
    });
  }
}
