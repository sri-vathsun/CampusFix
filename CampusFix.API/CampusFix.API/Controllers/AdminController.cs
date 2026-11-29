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


        // GET: api/Admin/issues
        [HttpGet("issues")]
        public async Task<IActionResult> GetAllIssues(
            [FromQuery] IssueStatus? status,
            [FromQuery] IssuePriority? priority)
        {
            var query = _context.Issues.AsNoTracking();

            // Filter by issue status
            if (status.HasValue)
            {
                query = query.Where(i => i.Status == status.Value);
            }

            // Filter by issue priority
            if (priority.HasValue)
            {
                query = query.Where(i => i.Priority == priority.Value);
            }

            var issues = await query
                .OrderByDescending(i => i.CreatedAt)
                .Select(i => new
                {
                    i.IssueId,
                    i.Title,
                    i.Description,
                    i.Category,
                    i.Location,
                    i.ImageUrl,
                    Status = i.Status.ToString(),
                    Priority = i.Priority.ToString(),
                    i.StudentId,
                    StudentName = _context.Users
                        .Where(u => u.UserId == i.StudentId)
                        .Select(u => u.FullName)
                        .FirstOrDefault(),
                    i.AssignedStaffId,
                    AssignedStaffName = _context.Users
                        .Where(u => u.UserId == i.AssignedStaffId)
                        .Select(u => u.FullName)
                        .FirstOrDefault(),
                    i.CreatedAt,
                    i.UpdatedAt,
                    i.ResolvedAt
                })
                .ToListAsync();

            return Ok(issues);
        }


        // GET: api/Admin/issues/{id}
        [HttpGet("issues/{id}")]
        public async Task<IActionResult> GetIssueById(int id)
        {
            var issue = await _context.Issues
                .AsNoTracking()
                .Where(i => i.IssueId == id)
                .Select(i => new
                {
                    i.IssueId,
                    i.Title,
                    i.Description,
                    i.Category,
                    i.Location,
                    i.ImageUrl,
                    Status = i.Status.ToString(),
                    Priority = i.Priority.ToString(),
                    i.StudentId,
                    StudentName = _context.Users
                        .Where(u => u.UserId == i.StudentId)
                        .Select(u => u.FullName)
                        .FirstOrDefault(),
                    i.AssignedStaffId,
                    AssignedStaffName = _context.Users
                        .Where(u => u.UserId == i.AssignedStaffId)
                        .Select(u => u.FullName)
                        .FirstOrDefault(),
                    i.CreatedAt,
                    i.UpdatedAt,
                    i.ResolvedAt
                })
                .FirstOrDefaultAsync();

            if (issue == null)
            {
                return NotFound(new
                {
                    message = "Issue not found."
                });
            }

            return Ok(issue);
        }


        // PUT: api/Admin/issues/{id}/assign
        [HttpPut("issues/{id}/assign")]
        public async Task<IActionResult> AssignIssue(
            int id,
            AssignIssueDto dto)
        {
            // Find the issue
            var issue = await _context.Issues
                .FirstOrDefaultAsync(i => i.IssueId == id);

            if (issue == null)
            {
                return NotFound(new
                {
                    message = "Issue not found."
                });
            }

            // Find an active Maintenance Staff member
            var staff = await _context.Users
                .FirstOrDefaultAsync(u =>
                    u.UserId == dto.StaffId &&
                    u.Role == Role.MaintenanceStaff &&
                    u.IsActive);

            if (staff == null)
            {
                return BadRequest(new
                {
                    message = "Invalid or inactive maintenance staff account."
                });
            }

            // Assign the issue
            issue.AssignedStaffId = staff.UserId;
            issue.Status = IssueStatus.Assigned;
            issue.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Issue assigned successfully.",
                issueId = issue.IssueId,
                assignedStaffId = staff.UserId,
                staffName = staff.FullName,
                status = issue.Status.ToString()
            });
        }


        // PUT: api/Admin/issues/{id}/priority
        [HttpPut("issues/{id}/priority")]
        public async Task<IActionResult> UpdateIssuePriority(
            int id,
            UpdateIssuePriorityDto dto)
        {
            var issue = await _context.Issues
                .FirstOrDefaultAsync(i => i.IssueId == id);

            if (issue == null)
            {
                return NotFound(new
                {
                    message = "Issue not found."
                });
            }

            issue.Priority = dto.Priority;
            issue.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Issue priority updated successfully.",
                issueId = issue.IssueId,
                priority = issue.Priority.ToString()
            });
        }


        [HttpGet("dashboard/analytics")]
        public async Task<IActionResult> GetDashboardAnalytics()
        {
            var totalIssues = await _context.Issues.CountAsync();

            var pendingIssues = await _context.Issues
                .CountAsync(i => i.Status == IssueStatus.Pending);

            var assignedIssues = await _context.Issues
                .CountAsync(i => i.Status == IssueStatus.Assigned);

            var inProgressIssues = await _context.Issues
                .CountAsync(i => i.Status == IssueStatus.InProgress);

            var resolvedIssues = await _context.Issues
                .CountAsync(i => i.Status == IssueStatus.Resolved);

            var prioritySummary = await _context.Issues
                .GroupBy(i => i.Priority)
                .Select(group => new
                {
                    Priority = group.Key.ToString(),
                    Count = group.Count()
                })
                .ToListAsync();

            var totalStudents = await _context.Users
                .CountAsync(u => u.Role == Role.Student);

            var totalStaff = await _context.Users
                .CountAsync(u => u.Role == Role.MaintenanceStaff);

            return Ok(new
            {
                totalIssues,
                pendingIssues,
                assignedIssues,
                inProgressIssues,
                resolvedIssues,
                totalStudents,
                totalStaff,
                prioritySummary
            });
        }

    }
}
