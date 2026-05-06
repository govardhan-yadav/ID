using System;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using SecureBank.Application.DTOs.Common;
using SecureBank.Application.DTOs.Transaction;
using SecureBank.Application.Interfaces;
using SecureBank.Infrastructure.Data;

namespace SecureBank.Infrastructure.Services
{
    public class TransactionService : ITransactionService
    {
        private readonly ApplicationDbContext _context;

        public TransactionService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<ApiResponse<PagedResult<TransactionResponse>>> GetTransactionsAsync(Guid userId, TransactionSearchRequest request)
        {
            var query = _context.Transactions
                .Include(t => t.Account)
                .Where(t => t.Account.UserId == userId)
                .AsQueryable();

            if (request.AccountId.HasValue)
                query = query.Where(t => t.AccountId == request.AccountId.Value);

            if (request.StartDate.HasValue)
                query = query.Where(t => t.CreatedAt >= request.StartDate.Value);

            if (request.EndDate.HasValue)
                query = query.Where(t => t.CreatedAt <= request.EndDate.Value);

            if (request.MinAmount.HasValue)
                query = query.Where(t => t.Amount >= request.MinAmount.Value);

            if (request.MaxAmount.HasValue)
                query = query.Where(t => t.Amount <= request.MaxAmount.Value);

            if (request.Type.HasValue)
                query = query.Where(t => t.Type == request.Type.Value);

            if (!string.IsNullOrEmpty(request.Keyword))
                query = query.Where(t => t.Description.Contains(request.Keyword) || t.TransactionReference.Contains(request.Keyword));

            // Sorting
            query = request.SortBy switch
            {
                "DateAsc" => query.OrderBy(t => t.CreatedAt),
                "AmountAsc" => query.OrderBy(t => t.Amount),
                "AmountDesc" => query.OrderByDescending(t => t.Amount),
                _ => query.OrderByDescending(t => t.CreatedAt), // DateDesc is default
            };

            var totalCount = await query.CountAsync();
            var items = await query
                .Skip((request.PageNumber - 1) * request.PageSize)
                .Take(request.PageSize)
                .Select(t => new TransactionResponse
                {
                    Id = t.Id,
                    TransactionReference = t.TransactionReference,
                    AccountId = t.AccountId,
                    Type = t.Type,
                    Amount = t.Amount,
                    BalanceAfter = t.BalanceAfter,
                    Description = t.Description,
                    Status = t.Status,
                    CreatedAt = t.CreatedAt
                })
                .ToListAsync();

            return ApiResponse<PagedResult<TransactionResponse>>.SuccessResponse(new PagedResult<TransactionResponse>
            {
                Items = items,
                TotalCount = totalCount,
                PageNumber = request.PageNumber,
                PageSize = request.PageSize
            });
        }

        public async Task<ApiResponse<TransactionResponse>> GetTransactionByIdAsync(Guid userId, Guid transactionId)
        {
            var transaction = await _context.Transactions
                .Include(t => t.Account)
                .FirstOrDefaultAsync(t => t.Id == transactionId && t.Account.UserId == userId);

            if (transaction == null)
                return ApiResponse<TransactionResponse>.ErrorResponse("Transaction not found.");

            return ApiResponse<TransactionResponse>.SuccessResponse(new TransactionResponse
            {
                Id = transaction.Id,
                TransactionReference = transaction.TransactionReference,
                AccountId = transaction.AccountId,
                Type = transaction.Type,
                Amount = transaction.Amount,
                BalanceAfter = transaction.BalanceAfter,
                Description = transaction.Description,
                Status = transaction.Status,
                CreatedAt = transaction.CreatedAt
            });
        }

        public async Task<byte[]> ExportTransactionsToCsvAsync(Guid userId, TransactionSearchRequest request)
        {
            // Simplified for brevity, usually use CsvHelper
            var pagedResult = await GetTransactionsAsync(userId, new TransactionSearchRequest 
            { 
                AccountId = request.AccountId,
                StartDate = request.StartDate,
                EndDate = request.EndDate,
                MinAmount = request.MinAmount,
                MaxAmount = request.MaxAmount,
                Type = request.Type,
                Keyword = request.Keyword,
                PageNumber = 1,
                PageSize = 10000 // Export max 10k
            });

            var sb = new StringBuilder();
            sb.AppendLine("Date,Reference,Account,Type,Amount,Balance,Description,Status");

            if (pagedResult.Data != null)
            {
                foreach (var t in pagedResult.Data.Items)
                {
                    sb.AppendLine($"{t.CreatedAt:yyyy-MM-dd HH:mm},{t.TransactionReference},{t.AccountId},{t.Type},{t.Amount},{t.BalanceAfter},\"{t.Description.Replace("\"", "\"\"")}\",{t.Status}");
                }
            }

            return Encoding.UTF8.GetBytes(sb.ToString());
        }
    }
}
