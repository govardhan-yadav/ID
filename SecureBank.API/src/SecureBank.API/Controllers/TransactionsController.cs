using System;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SecureBank.Application.DTOs.Transaction;
using SecureBank.Application.Interfaces;

namespace SecureBank.API.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class TransactionsController : ControllerBase
    {
        private readonly ITransactionService _transactionService;

        public TransactionsController(ITransactionService transactionService)
        {
            _transactionService = transactionService;
        }

        private Guid GetUserId()
        {
            var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return string.IsNullOrEmpty(userIdString) ? Guid.Empty : Guid.Parse(userIdString);
        }

        [HttpGet]
        public async Task<IActionResult> GetTransactions([FromQuery] TransactionSearchRequest request)
        {
            var result = await _transactionService.GetTransactionsAsync(GetUserId(), request);
            return Ok(result);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetTransaction(Guid id)
        {
            var result = await _transactionService.GetTransactionByIdAsync(GetUserId(), id);
            if (!result.Success)
                return NotFound(result);

            return Ok(result);
        }

        [HttpGet("export")]
        public async Task<IActionResult> ExportTransactions([FromQuery] TransactionSearchRequest request)
        {
            var bytes = await _transactionService.ExportTransactionsToCsvAsync(GetUserId(), request);
            return File(bytes, "text/csv", $"transactions_{DateTime.UtcNow:yyyyMMddHHmmss}.csv");
        }
    }
}
