export interface TransferRequest {
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  description: string;
}

export interface TransferResponse {
  transactionId: string;
  transactionReference: string;
  amount: number;
  balanceAfter: number;
  timestamp: string;
}
