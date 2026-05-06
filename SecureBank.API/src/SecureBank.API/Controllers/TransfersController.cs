using System;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SecureBank.Application.DTOs.Transfer;
using SecureBank.Application.Interfaces;

namespace SecureBank.API.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class TransfersController : ControllerBase
    {
        private readonly ITransferService _transferService;

        public TransfersController(ITransferService transferService)
        {
            _transferService = transferService;
        }

        private Guid GetUserId()
        {
            var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return string.IsNullOrEmpty(userIdString) ? Guid.Empty : Guid.Parse(userIdString);
        }

        [HttpPost]
        public async Task<IActionResult> ExecuteTransfer([FromBody] TransferRequest request)
        {
            var result = await _transferService.ExecuteTransferAsync(GetUserId(), request);
            if (!result.Success)
                return BadRequest(result);

            return Ok(result);
        }

        [HttpGet("receipt/{id}")]
        public async Task<IActionResult> GetReceipt(Guid id)
        {
            var result = await _transferService.GetTransferReceiptAsync(GetUserId(), id);
            if (!result.Success)
                return NotFound(result);

            return Ok(result);
        }
    }
}
