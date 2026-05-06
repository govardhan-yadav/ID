using System.Collections.Generic;

namespace SecureBank.Application.DTOs.Dashboard
{
    public class DashboardSummaryResponse
    {
        public decimal TotalNetWorth { get; set; }
        public int TotalAccounts { get; set; }
        public int TotalTransactions { get; set; }
        public decimal TotalDeposits { get; set; }
        public decimal TotalWithdrawals { get; set; }
    }

    public class ChartDataPoint
    {
        public string Label { get; set; } = string.Empty;
        public decimal Value { get; set; }
    }

    public class DashboardChartsResponse
    {
        public List<ChartDataPoint> AccountBalances { get; set; } = new();
        public List<ChartDataPoint> MonthlyTransactions { get; set; } = new();
    }
}
