using CampusFix.API.Data;
using CampusFix.API.DTOs;
using CampusFix.API.Enums;
using CampusFix.API.Models;
using CampusFix.API.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;

namespace CampusFix.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly AuthService _authService;
        private readonly JwtService _jwtService;

        public AuthController(
    AppDbContext context,
    AuthService authService,
    JwtService jwtService)
        {
            _context = context;
            _authService = authService;
            _jwtService = jwtService;
        }

        // POST: api/Auth/register
        [HttpPost("register")]
        public async Task<IActionResult> Register(RegisterDto dto)
        {
            // Check whether the email already exists
            var existingUser = await _context.Users
                .AnyAsync(u => u.Email == dto.Email);

            if (existingUser)
            {
                return BadRequest(new
                {
                    message = "Email is already registered."
                });
            }

            // Create a new user
            var user = new User
            {
                FullName = dto.FullName,
                Email = dto.Email,
                Role = Role.Student,
                IsActive = true
            };

            // Hash the password
            user.PasswordHash = _authService.HashPassword(
                user,
                dto.Password
            );

            // Save user to database
            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Registration successful."
            });
        }


        // POST: api/Auth/login
        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginDto dto)
        {
            // Find user by email
            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Email == dto.Email);

            if (user == null || !user.IsActive)
            {
                return Unauthorized(new
                {
                    message = "Invalid email or password."
                });
            }

            // Verify password
            var isPasswordValid = _authService.VerifyPassword(
                user,
                dto.Password
            );

            if (!isPasswordValid)
            {
                return Unauthorized(new
                {
                    message = "Invalid email or password."
                });
            }

            // Generate JWT token
            var token = _jwtService.GenerateToken(user);

            return Ok(new
            {
                message = "Login successful.",
                token = token,
                user = new
                {
                    user.UserId,
                    user.FullName,
                    user.Email,
                    Role = user.Role.ToString()
                }
            });
        }


        // GET: api/Auth/me
        [Authorize]
        [HttpGet("me")]
        public IActionResult GetCurrentUser()
        {
            return Ok(new
            {
                message = "You are authenticated successfully.",
                userId = User.FindFirst(
                    System.Security.Claims.ClaimTypes.NameIdentifier)?.Value,

                email = User.FindFirst(
                    System.Security.Claims.ClaimTypes.Email)?.Value,

                role = User.FindFirst(
                    System.Security.Claims.ClaimTypes.Role)?.Value
            });
        }
    }
}