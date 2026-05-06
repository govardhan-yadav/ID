using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SecureBank.Application.Interfaces;
using SecureBank.Domain.Enums;

namespace SecureBank.API.Controllers
{
    [Authorize(Roles = "Admin")]
    [Route("api/[controller]")]
    [ApiController]
    public class AdminController : ControllerBase
    {
        private readonly IAdminService _adminService;
        private readonly IAccountService _accountService;

        public AdminController(IAdminService adminService, IAccountService accountService)
        {
            _adminService = adminService;
            _accountService = accountService;
        }

        [HttpGet("users")]
        public async Task<IActionResult> GetUsers()
        {
            var result = await _adminService.GetAllUsersAsync();
            return Ok(result);
        }

        [HttpPut("users/{id}/toggle-status")]
        public async Task<IActionResult> ToggleUserStatus(string id)
        {
            var result = await _adminService.ToggleUserStatusAsync(id);
            if (!result.Success)
                return BadRequest(result);

            return Ok(result);
        }

        [HttpPut("accounts/{accountId}/status")]
        public async Task<IActionResult> UpdateAccountStatus(Guid accountId, [FromBody] int status)
        {
            var result = await _accountService.UpdateAccountStatusAsync(accountId, (AccountStatus)status);
            if (!result.Success)
                return BadRequest(result);

            return Ok(result);
        }
    }
}
