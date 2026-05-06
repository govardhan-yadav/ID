import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, PagedResult } from '../models/api-response.model';
import { TransactionResponse, TransactionSearchRequest } from '../models/transaction.model';

@Injectable({
  providedIn: 'root'
})
export class TransactionService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/transactions`;

  getTransactions(request: TransactionSearchRequest): Observable<ApiResponse<PagedResult<TransactionResponse>>> {
    let params = new HttpParams()
      .set('pageNumber', request.pageNumber.toString())
      .set('pageSize', request.pageSize.toString())
      .set('sortBy', request.sortBy);

    if (request.accountId) params = params.set('accountId', request.accountId);
    if (request.startDate) params = params.set('startDate', request.startDate);
    if (request.endDate) params = params.set('endDate', request.endDate);
    if (request.minAmount) params = params.set('minAmount', request.minAmount.toString());
    if (request.maxAmount) params = params.set('maxAmount', request.maxAmount.toString());
    if (request.type !== undefined) params = params.set('type', request.type.toString());
    if (request.keyword) params = params.set('keyword', request.keyword);

    return this.http.get<ApiResponse<PagedResult<TransactionResponse>>>(this.baseUrl, { params });
  }

  getTransaction(id: string): Observable<ApiResponse<TransactionResponse>> {
    return this.http.get<ApiResponse<TransactionResponse>>(`${this.baseUrl}/${id}`);
  }

  exportTransactions(request: TransactionSearchRequest): void {
    let params = new HttpParams();
    if (request.accountId) params = params.set('accountId', request.accountId);
    if (request.startDate) params = params.set('startDate', request.startDate);
    if (request.endDate) params = params.set('endDate', request.endDate);
    if (request.type !== undefined) params = params.set('type', request.type.toString());

    window.open(`${this.baseUrl}/export?${params.toString()}`, '_blank');
  }
}
