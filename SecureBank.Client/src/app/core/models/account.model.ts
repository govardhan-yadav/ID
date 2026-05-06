export interface AccountResponse {
  id: string;
  accountNumber: string;
  accountType: number;
  balance: number;
  minimumBalance: number;
  status: number;
  createdAt: string;
}

export interface CreateAccountRequest {
  accountType: number;
  initialDeposit: number;
}

export enum AccountType {
  Savings = 1,
  Checking = 2,
  FixedDeposit = 3,
  RecurringDeposit = 4
}

export enum AccountStatus {
  Active = 1,
  Inactive = 2,
  Closed = 3
}
