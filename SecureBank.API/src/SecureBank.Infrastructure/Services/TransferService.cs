using System;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using SecureBank.Application.DTOs.Common;
using SecureBank.Application.DTOs.Transfer;
using SecureBank.Application.Interfaces;
using SecureBank.Domain.Entities;
using SecureBank.Domain.Enums;
using SecureBank.Infrastructure.Data;

namespace SecureBank.Infrastructure.Services
{
    public class TransferService : ITransferService
    {
        private readonly ApplicationDbContext _context;

        public TransferService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<ApiResponse<TransferResponse>> ExecuteTransferAsync(Guid userId, TransferRequest request)
        {
            if (request.FromAccountId == request.ToAccountId)
                return ApiResponse<TransferResponse>.ErrorResponse("Cannot transfer to the same account.");

            if (request.Amount <= 0)
                return ApiResponse<TransferResponse>.ErrorResponse("Transfer amount must be greater than zero.");

            // Use transaction for atomicity
            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                var fromAccount = await _context.BankAccounts
                    .FirstOrDefaultAsync(x => x.Id == request.FromAccountId && x.UserId == userId);

                if (fromAccount == null || fromAccount.Status != AccountStatus.Active)
                    return ApiResponse<TransferResponse>.ErrorResponse("Source account not found or inactive.");

                if (fromAccount.Balance - request.Amount < fromAccount.MinimumBalance)
                    return ApiResponse<TransferResponse>.ErrorResponse("Insufficient funds to maintain minimum balance.");

                var toAccount = await _context.BankAccounts
                    .FirstOrDefaultAsync(x => x.Id == request.ToAccountId);

                if (toAccount == null || toAccount.Status != AccountStatus.Active)
                    return ApiResponse<TransferResponse>.ErrorResponse("Destination account not found or inactive.");

                // Deduct from sender
                fromAccount.Balance -= request.Amount;

                // Add to receiver
                toAccount.Balance += request.Amount;

                var transactionReference = Guid.NewGuid().ToString().Substring(0, 8).ToUpper();

                // Create Transaction records
                var debitTransaction = new Transaction
                {
                    AccountId = fromAccount.Id,
                    Type = TransactionType.Transfer,
                    Amount = request.Amount,
                    BalanceAfter = fromAccount.Balance,
                    Description = $"Transfer to {toAccount.AccountNumber}: {request.Description}",
                    TransactionReference = transactionReference + "-DR",
                    Status = TransactionStatus.Completed
                };

                var creditTransaction = new Transaction
                {
                    AccountId = toAccount.Id,
                    Type = TransactionType.Transfer,
                    Amount = request.Amount,
                    BalanceAfter = toAccount.Balance,
                    Description = $"Transfer from {fromAccount.AccountNumber}: {request.Description}",
                    TransactionReference = transactionReference + "-CR",
                    Status = TransactionStatus.Completed
                };

                await _context.Transactions.AddAsync(debitTransaction);
                await _context.Transactions.AddAsync(creditTransaction);

                // Link transactions
                debitTransaction.RelatedTransactionId = creditTransaction.Id;
                creditTransaction.RelatedTransactionId = debitTransaction.Id;

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return ApiResponse<TransferResponse>.SuccessResponse(new TransferResponse
                {
                    TransactionId = debitTransaction.Id,
                    TransactionReference = debitTransaction.TransactionReference,
                    Amount = debitTransaction.Amount,
                    BalanceAfter = debitTransaction.BalanceAfter,
                    Timestamp = debitTransaction.CreatedAt
                }, "Transfer successful.");
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                // In production, log the exception (ex)
                return ApiResponse<TransferResponse>.ErrorResponse("An error occurred during the transfer.");
            }
        }

        public async Task<ApiResponse<TransferResponse>> GetTransferReceiptAsync(Guid userId, Guid transactionId)
        {
            var transaction = await _context.Transactions
                .Include(x => x.Account)
                .FirstOrDefaultAsync(x => x.Id == transactionId && x.Account.UserId == userId);

            if (transaction == null)
                return ApiResponse<TransferResponse>.ErrorResponse("Transaction not found.");

            return ApiResponse<TransferResponse>.SuccessResponse(new TransferResponse
            {
                TransactionId = transaction.Id,
                TransactionReference = transaction.TransactionReference,
                Amount = transaction.Amount,
                BalanceAfter = transaction.BalanceAfter,
                Timestamp = transaction.CreatedAt
            });
        }
    }
}
