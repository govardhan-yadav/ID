export interface DashboardSummaryResponse {
  totalNetWorth: number;
  totalAccounts: number;
  totalTransactions: number;
  totalDeposits: number;
  totalWithdrawals: number;
}

export interface ChartDataPoint {
  label: string;
  value: number;
}

export interface DashboardChartsResponse {
  accountBalances: ChartDataPoint[];
  monthlyTransactions: ChartDataPoint[];
}
