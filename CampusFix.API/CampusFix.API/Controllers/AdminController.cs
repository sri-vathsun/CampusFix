
using CampusFix.API.Data;
using CampusFix.API.DTOs;
using CampusFix.API.Enums;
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

        public AdminController(AppDbContext context)
        {
            _context = context;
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

        // PUT: api/Admin/students/{id}/status
        [HttpPut("students/{id}/status")]
        public async Task<IActionResult> UpdateStudentStatus(
            int id,
            UpdateStudentStatusDto dto)
        {
            var student = await _context.Users
                .FirstOrDefaultAsync(u =>
                    u.UserId == id && u.Role == Role.Student);

            if (student == null)
            {
                return NotFound(new
                {
                    message = "Student not found."
                });
            }

            student.IsActive = dto.IsActive;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = dto.IsActive
                    ? "Student account activated successfully."
                    : "Student account deactivated successfully.",
                studentId = student.UserId,
                isActive = student.IsActive
            });
        }
    }
}
