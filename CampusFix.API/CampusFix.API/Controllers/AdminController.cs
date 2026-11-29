using CampusFix.API.Models;
using CampusFix.API.Data;
using CampusFix.API.DTOs;
using CampusFix.API.Enums;
using CampusFix.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CampusFix.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class AdminController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly AuthService _authService;

        public AdminController(AppDbContext context, AuthService authService)
        {
            _context = context;
            _authService = authService;

        }

        // GET: api/Admin/dashboard
        [HttpGet("dashboard")]
        public IActionResult GetDashboard()
        {
            return Ok(new
            {
                message = "Welcome to the Admin Dashboard!",
                role = "Admin"
            });
        }

        // GET: api/Admin/students
        [HttpGet("students")]
        public async Task<IActionResult> GetAllStudents()
        {
            var students = await _context.Users
                .Where(u => u.Role == Role.Student)
                .Select(u => new
                {
                    u.UserId,
                    u.FullName,
                    u.Email,
                    u.IsActive,
                    u.CreatedAt
                })
                .ToListAsync();

            return Ok(students);
        }

        // GET: api/Admin/students/{id}
        [HttpGet("students/{id}")]
        public async Task<IActionResult> GetStudentById(int id)
        {
            var student = await _context.Users
                .Where(u => u.UserId == id && u.Role == Role.Student)
                .Select(u => new
                {
                    u.UserId,
                    u.FullName,
                    u.Email,
                    u.IsActive,
                    u.CreatedAt
                })
                .FirstOrDefaultAsync();

            if (student == null)
            {
                return NotFound(new
                {
                    message = "Student not found."
                });
            }

            return Ok(student);
        }


        // PUT: api/Admin/staff/{id}/status
        [HttpPut("staff/{id}/status")]
        public async Task<IActionResult> UpdateStaffStatus(
            int id,
            UpdateStudentStatusDto dto)
        {
            var staff = await _context.Users
                .FirstOrDefaultAsync(u =>
                    u.UserId == id &&
                    u.Role == Role.MaintenanceStaff);

            if (staff == null)
            {
                return NotFound(new
                {
                    message = "Maintenance staff not found."
                });
            }

            staff.IsActive = dto.IsActive;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = dto.IsActive
                    ? "Staff account activated successfully."
                    : "Staff account deactivated successfully.",
                staffId = staff.UserId,
                isActive = staff.IsActive
            });
        }



        // POST: api/Admin/staff
        [HttpPost("staff")]
        public async Task<IActionResult> CreateStaff(
            CreateMaintenanceStaffDto dto)
        {
            var emailExists = await _context.Users
                .AnyAsync(u => u.Email == dto.Email);

            if (emailExists)
            {
                return BadRequest(new
                {
                    message = "Email is already registered."
                });
            }

            var staff = new User
            {
                FullName = dto.FullName,
                Email = dto.Email,
                Role = Role.MaintenanceStaff,
                IsActive = true
            };

            staff.PasswordHash = _authService.HashPassword(
                staff,
                dto.Password
            );

            _context.Users.Add(staff);
            await _context.SaveChangesAsync();

            return CreatedAtAction(
                nameof(GetStaffById),
                new { id = staff.UserId },
                new
                {
                    message = "Maintenance staff created successfully.",
                    staffId = staff.UserId,
                    staff.FullName,
                    staff.Email,
                    role = staff.Role.ToString(),
                    staff.IsActive
                });
        }


        // GET: api/Admin/staff
        [HttpGet("staff")]
        public async Task<IActionResult> GetAllStaff()
        {
            var staff = await _context.Users
                .Where(u => u.Role == Role.MaintenanceStaff)
                .Select(u => new
                {
                    u.UserId,
                    u.FullName,
                    u.Email,
                    u.IsActive,
                    u.CreatedAt
                })
                .ToListAsync();

            return Ok(staff);
        }


        // GET: api/Admin/staff/{id}
        [HttpGet("staff/{id}")]
        public async Task<IActionResult> GetStaffById(int id)
        {
            var staff = await _context.Users
                .Where(u =>
                    u.UserId == id &&
                    u.Role == Role.MaintenanceStaff)
                .Select(u => new
                {
                    u.UserId,
                    u.FullName,
                    u.Email,
                    u.IsActive,
                    u.CreatedAt
                })
                .FirstOrDefaultAsync();

            if (staff == null)
            {
                return NotFound(new
                {
                    message = "Maintenance staff not found."
                });
            }

            return Ok(staff);
        }


    }
}
