using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using SecureBank.Application.DTOs.Common;
using SecureBank.Application.DTOs.Dashboard;
using SecureBank.Application.Interfaces;
using SecureBank.Domain.Enums;
using SecureBank.Infrastructure.Data;

namespace SecureBank.Infrastructure.Services
{
    public class DashboardService : IDashboardService
    {
        private readonly ApplicationDbContext _context;

        public DashboardService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<ApiResponse<DashboardSummaryResponse>> GetSummaryAsync(Guid userId)
        {
            var accounts = await _context.BankAccounts
                .Where(x => x.UserId == userId)
                .ToListAsync();

            var totalNetWorth = accounts.Sum(x => x.Balance);
            var totalAccounts = accounts.Count;

            var transactions = await _context.Transactions
                .Include(t => t.Account)
                .Where(t => t.Account.UserId == userId)
                .ToListAsync();

            var totalTransactions = transactions.Count;
            var totalDeposits = transactions.Where(x => x.Type == TransactionType.Deposit || (x.Type == TransactionType.Transfer && x.TransactionReference.EndsWith("-CR"))).Sum(x => x.Amount);
            var totalWithdrawals = transactions.Where(x => x.Type == TransactionType.Withdrawal || (x.Type == TransactionType.Transfer && x.TransactionReference.EndsWith("-DR"))).Sum(x => x.Amount);

            return ApiResponse<DashboardSummaryResponse>.SuccessResponse(new DashboardSummaryResponse
            {
                TotalNetWorth = totalNetWorth,
                TotalAccounts = totalAccounts,
                TotalTransactions = totalTransactions,
                TotalDeposits = totalDeposits,
                TotalWithdrawals = totalWithdrawals
            });
        }

        public async Task<ApiResponse<DashboardChartsResponse>> GetChartsDataAsync(Guid userId)
        {
            var accounts = await _context.BankAccounts
                .Where(x => x.UserId == userId)
                .ToListAsync();

            var accountBalances = accounts.Select(x => new ChartDataPoint
            {
                Label = $"{x.AccountType} - *{x.AccountNumber.Substring(x.AccountNumber.Length - 4)}",
                Value = x.Balance
            }).ToList();

            var last6Months = Enumerable.Range(0, 6)
                .Select(i => DateTime.UtcNow.Date.AddMonths(-i))
                .Reverse()
                .ToList();

            var transactions = await _context.Transactions
                .Include(t => t.Account)
                .Where(t => t.Account.UserId == userId && t.CreatedAt >= last6Months.First())
                .ToListAsync();

            var monthlyTransactions = last6Months.Select(m => new ChartDataPoint
            {
                Label = m.ToString("MMM yyyy"),
                Value = transactions.Where(t => t.CreatedAt.Month == m.Month && t.CreatedAt.Year == m.Year).Sum(t => t.Amount)
            }).ToList();

            return ApiResponse<DashboardChartsResponse>.SuccessResponse(new DashboardChartsResponse
            {
                AccountBalances = accountBalances,
                MonthlyTransactions = monthlyTransactions
            });
        }
    }
}
