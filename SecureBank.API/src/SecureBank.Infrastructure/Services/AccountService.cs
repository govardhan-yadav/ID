using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using SecureBank.Application.DTOs.Account;
using SecureBank.Application.DTOs.Common;
using SecureBank.Application.Interfaces;
using SecureBank.Domain.Entities;
using SecureBank.Domain.Enums;
using SecureBank.Infrastructure.Data;

namespace SecureBank.Infrastructure.Services
{
    public class AccountService : IAccountService
    {
        private readonly ApplicationDbContext _context;

        public AccountService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<ApiResponse<AccountResponse>> CreateAccountAsync(Guid userId, CreateAccountRequest request)
        {
            var userAccountsCount = await _context.BankAccounts.CountAsync(x => x.UserId == userId);
            if (userAccountsCount >= 5)
                return ApiResponse<AccountResponse>.ErrorResponse("Maximum limit of 5 accounts reached.");

            var minBalance = GetMinimumBalance(request.AccountType);
            if (request.InitialDeposit < minBalance)
                return ApiResponse<AccountResponse>.ErrorResponse($"Minimum deposit for {request.AccountType} is ${minBalance}");

            var account = new BankAccount
            {
                UserId = userId,
                AccountNumber = await GenerateAccountNumberAsync(),
                AccountType = request.AccountType,
                Balance = request.InitialDeposit,
                MinimumBalance = minBalance,
                Status = AccountStatus.Active
            };

            if (request.InitialDeposit > 0)
            {
                var transaction = new Transaction
                {
                    AccountId = account.Id,
                    Account = account,
                    Type = TransactionType.Deposit,
                    Amount = request.InitialDeposit,
                    BalanceAfter = request.InitialDeposit,
                    Description = "Initial Deposit",
                    TransactionReference = Guid.NewGuid().ToString().Substring(0, 8).ToUpper()
                };
                account.Transactions.Add(transaction);
            }

            await _context.BankAccounts.AddAsync(account);
            await _context.SaveChangesAsync();

            return ApiResponse<AccountResponse>.SuccessResponse(MapToResponse(account), "Account created successfully.");
        }

        public async Task<ApiResponse<List<AccountResponse>>> GetUserAccountsAsync(Guid userId)
        {
            var accounts = await _context.BankAccounts
                .Where(x => x.UserId == userId)
                .Select(x => MapToResponse(x))
                .ToListAsync();

            return ApiResponse<List<AccountResponse>>.SuccessResponse(accounts);
        }

        public async Task<ApiResponse<AccountResponse>> GetAccountDetailsAsync(Guid userId, Guid accountId)
        {
            var account = await _context.BankAccounts
                .FirstOrDefaultAsync(x => x.Id == accountId && x.UserId == userId);

            if (account == null)
                return ApiResponse<AccountResponse>.ErrorResponse("Account not found.");

            return ApiResponse<AccountResponse>.SuccessResponse(MapToResponse(account));
        }

        public async Task<ApiResponse<bool>> UpdateAccountStatusAsync(Guid accountId, AccountStatus status)
        {
            var account = await _context.BankAccounts.FindAsync(accountId);
            if (account == null)
                return ApiResponse<bool>.ErrorResponse("Account not found.");

            account.Status = status;
            await _context.SaveChangesAsync();

            return ApiResponse<bool>.SuccessResponse(true, "Account status updated.");
        }

        private async Task<string> GenerateAccountNumberAsync()
        {
            var random = new Random();
            string accountNumber;
            bool exists;
            do
            {
                accountNumber = random.NextInt64(1000000000, 9999999999).ToString();
                exists = await _context.BankAccounts.AnyAsync(x => x.AccountNumber == accountNumber);
            } while (exists);

            return accountNumber;
        }

        private decimal GetMinimumBalance(AccountType type) => type switch
        {
            AccountType.Savings => 500m,
            AccountType.Checking => 100m,
            AccountType.FixedDeposit => 1000m,
            AccountType.RecurringDeposit => 100m,
            _ => 0m
        };

        private static AccountResponse MapToResponse(BankAccount account)
        {
            return new AccountResponse
            {
                Id = account.Id,
                AccountNumber = account.AccountNumber,
                AccountType = account.AccountType,
                Balance = account.Balance,
                MinimumBalance = account.MinimumBalance,
                Status = account.Status,
                CreatedAt = account.CreatedAt
            };
        }
    }
}
