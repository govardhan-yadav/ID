using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using SecureBank.Application.DTOs.Auth;
using SecureBank.Application.DTOs.Common;
using SecureBank.Application.Interfaces;
using SecureBank.Domain.Entities;
using SecureBank.Infrastructure.Data;

namespace SecureBank.Infrastructure.Services
{
    public class AuthService : IAuthService
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly RoleManager<ApplicationRole> _roleManager;
        private readonly ApplicationDbContext _context;
        private readonly IConfiguration _configuration;

        public AuthService(
            UserManager<ApplicationUser> userManager,
            RoleManager<ApplicationRole> roleManager,
            ApplicationDbContext context,
            IConfiguration configuration)
        {
            _userManager = userManager;
            _roleManager = roleManager;
            _context = context;
            _configuration = configuration;
        }

        public async Task<ApiResponse<AuthResponse>> RegisterAsync(RegisterRequest request)
        {
            var existingUser = await _userManager.FindByEmailAsync(request.Email);
            if (existingUser != null)
                return ApiResponse<AuthResponse>.ErrorResponse("User with this email already exists");

            var user = new ApplicationUser
            {
                UserName = request.Email,
                Email = request.Email,
                FirstName = request.FirstName,
                LastName = request.LastName
            };

            var result = await _userManager.CreateAsync(user, request.Password);
            if (!result.Succeeded)
            {
                return ApiResponse<AuthResponse>.ErrorResponse("User registration failed", result.Errors.Select(e => e.Description).ToList());
            }

            // Ensure role exists
            if (!await _roleManager.RoleExistsAsync("User"))
                await _roleManager.CreateAsync(new ApplicationRole("User"));

            await _userManager.AddToRoleAsync(user, "User");

            var token = await GenerateJwtToken(user);
            var refreshToken = GenerateRefreshTokenString();
            
            await SaveRefreshToken(user.Id, refreshToken);

            return ApiResponse<AuthResponse>.SuccessResponse(new AuthResponse
            {
                UserId = user.Id,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Email = user.Email,
                AccessToken = token,
                RefreshToken = refreshToken,
                Role = "User"
            }, "User registered successfully");
        }

        public async Task<ApiResponse<AuthResponse>> LoginAsync(LoginRequest request)
        {
            var user = await _userManager.FindByEmailAsync(request.Email);
            if (user == null || !user.IsActive)
                return ApiResponse<AuthResponse>.ErrorResponse("Invalid credentials or account is inactive");

            if (await _userManager.IsLockedOutAsync(user))
                return ApiResponse<AuthResponse>.ErrorResponse("Account is locked out. Try again later.");

            var isPasswordValid = await _userManager.CheckPasswordAsync(user, request.Password);
            if (!isPasswordValid)
            {
                await _userManager.AccessFailedAsync(user);
                return ApiResponse<AuthResponse>.ErrorResponse("Invalid credentials");
            }

            await _userManager.ResetAccessFailedCountAsync(user);

            var roles = await _userManager.GetRolesAsync(user);
            var role = roles.FirstOrDefault() ?? "User";

            var token = await GenerateJwtToken(user);
            var refreshToken = GenerateRefreshTokenString();
            
            await SaveRefreshToken(user.Id, refreshToken);

            return ApiResponse<AuthResponse>.SuccessResponse(new AuthResponse
            {
                UserId = user.Id,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Email = user.Email,
                AccessToken = token,
                RefreshToken = refreshToken,
                Role = role
            }, "Login successful");
        }

        public async Task<ApiResponse<AuthResponse>> RefreshTokenAsync(RefreshTokenRequest request)
        {
            var principal = GetPrincipalFromExpiredToken(request.Token);
            if (principal == null)
                return ApiResponse<AuthResponse>.ErrorResponse("Invalid access token");

            var userIdClaim = principal.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdClaim))
                return ApiResponse<AuthResponse>.ErrorResponse("Invalid access token claims");

            var userId = Guid.Parse(userIdClaim);
            var user = await _userManager.FindByIdAsync(userId.ToString());

            if (user == null || !user.IsActive)
                return ApiResponse<AuthResponse>.ErrorResponse("User not found or inactive");

            var savedRefreshToken = await _context.RefreshTokens
                .FirstOrDefaultAsync(x => x.Token == request.RefreshToken && x.UserId == userId);

            if (savedRefreshToken == null || !savedRefreshToken.IsActive)
                return ApiResponse<AuthResponse>.ErrorResponse("Invalid or expired refresh token");

            // Revoke old token
            savedRefreshToken.IsRevoked = true;
            _context.RefreshTokens.Update(savedRefreshToken);

            // Generate new
            var roles = await _userManager.GetRolesAsync(user);
            var role = roles.FirstOrDefault() ?? "User";

            var newAccessToken = await GenerateJwtToken(user);
            var newRefreshToken = GenerateRefreshTokenString();
            
            await SaveRefreshToken(user.Id, newRefreshToken);
            await _context.SaveChangesAsync();

            return ApiResponse<AuthResponse>.SuccessResponse(new AuthResponse
            {
                UserId = user.Id,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Email = user.Email,
                AccessToken = newAccessToken,
                RefreshToken = newRefreshToken,
                Role = role
            });
        }

        public async Task<ApiResponse<string>> ForgotPasswordAsync(ForgotPasswordRequest request)
        {
            var user = await _userManager.FindByEmailAsync(request.Email);
            if (user == null)
                return ApiResponse<string>.SuccessResponse("If the email exists, a reset token has been sent."); // Prevent enumeration

            var token = await _userManager.GeneratePasswordResetTokenAsync(user);
            // In a real app, send token via email
            Console.WriteLine($"Password Reset Token for {user.Email}: {token}");

            return ApiResponse<string>.SuccessResponse($"Reset token generated. Check server logs for the token.");
        }

        public async Task<ApiResponse<string>> ResetPasswordAsync(ResetPasswordRequest request)
        {
            var user = await _userManager.FindByEmailAsync(request.Email);
            if (user == null)
                return ApiResponse<string>.ErrorResponse("Invalid request");

            var result = await _userManager.ResetPasswordAsync(user, request.Token, request.NewPassword);
            if (!result.Succeeded)
                return ApiResponse<string>.ErrorResponse("Failed to reset password", result.Errors.Select(e => e.Description).ToList());

            return ApiResponse<string>.SuccessResponse("Password reset successfully");
        }

        public async Task<ApiResponse<string>> LogoutAsync(string userId)
        {
            if (Guid.TryParse(userId, out var uid))
            {
                var tokens = await _context.RefreshTokens.Where(x => x.UserId == uid && !x.IsRevoked).ToListAsync();
                foreach (var token in tokens)
                {
                    token.IsRevoked = true;
                }
                await _context.SaveChangesAsync();
            }
            return ApiResponse<string>.SuccessResponse("Logged out successfully");
        }

        private async Task<string> GenerateJwtToken(ApplicationUser user)
        {
            var roles = await _userManager.GetRolesAsync(user);
            
            var claims = new List<Claim>
            {
                new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
                new Claim(JwtRegisteredClaimNames.Email, user.Email!),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Name, $"{user.FirstName} {user.LastName}")
            };

            foreach (var role in roles)
            {
                claims.Add(new Claim(ClaimTypes.Role, role));
            }

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]!));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
            var expires = DateTime.UtcNow.AddMinutes(int.Parse(_configuration["Jwt:AccessTokenExpirationMinutes"] ?? "15"));

            var token = new JwtSecurityToken(
                _configuration["Jwt:Issuer"],
                _configuration["Jwt:Audience"],
                claims,
                expires: expires,
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        private string GenerateRefreshTokenString()
        {
            var randomNumber = new byte[32];
            using var rng = RandomNumberGenerator.Create();
            rng.GetBytes(randomNumber);
            return Convert.ToBase64String(randomNumber);
        }

        private async Task SaveRefreshToken(Guid userId, string tokenString)
        {
            var refreshToken = new RefreshToken
            {
                UserId = userId,
                Token = tokenString,
                ExpiresAt = DateTime.UtcNow.AddDays(int.Parse(_configuration["Jwt:RefreshTokenExpirationDays"] ?? "7")),
                IsRevoked = false
            };
            await _context.RefreshTokens.AddAsync(refreshToken);
            await _context.SaveChangesAsync();
        }

        private ClaimsPrincipal? GetPrincipalFromExpiredToken(string token)
        {
            var tokenValidationParameters = new TokenValidationParameters
            {
                ValidateAudience = false,
                ValidateIssuer = false,
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]!)),
                ValidateLifetime = false // we want to get claims from expired token
            };

            var tokenHandler = new JwtSecurityTokenHandler();
            var principal = tokenHandler.ValidateToken(token, tokenValidationParameters, out SecurityToken securityToken);

            if (securityToken is not JwtSecurityToken jwtSecurityToken || 
                !jwtSecurityToken.Header.Alg.Equals(SecurityAlgorithms.HmacSha256, StringComparison.InvariantCultureIgnoreCase))
                throw new SecurityTokenException("Invalid token");

            return principal;
        }
    }
}
