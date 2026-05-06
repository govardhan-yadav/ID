export interface TransactionResponse {
  id: string;
  transactionReference: string;
  accountId: string;
  type: number;
  amount: number;
  balanceAfter: number;
  description: string;
  status: number;
  createdAt: string;
}

export interface TransactionSearchRequest {
  accountId?: string;
  startDate?: string;
  endDate?: string;
  minAmount?: number;
  maxAmount?: number;
  type?: number;
  keyword?: string;
  pageNumber: number;
  pageSize: number;
  sortBy: string;
}

export enum TransactionType {
  Deposit = 1,
  Withdrawal = 2,
  Transfer = 3
}

export enum TransactionStatus {
  Pending = 1,
  Completed = 2,
  Failed = 3,
  RolledBack = 4
}
