
using CampusFix.API.Data;
using CampusFix.API.DTOs;
using CampusFix.API.Enums;
using CampusFix.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace CampusFix.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "MaintenanceStaff")]
    public class MaintenanceStaffController : ControllerBase
    {
        private readonly AppDbContext _context;

        public MaintenanceStaffController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/MaintenanceStaff/issues
        // Feature 1: View assigned issues
        [HttpGet("issues")]
        public async Task<IActionResult> GetAssignedIssues()
        {
            var staffIdValue = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(staffIdValue, out var staffId))
                return Unauthorized();

            var issues = await _context.Issues
                .AsNoTracking()
                .Where(i => i.AssignedStaffId == staffId)
                .OrderByDescending(i => i.CreatedAt)
                .Select(i => new
                {
                    i.IssueId,
                    i.Title,
                    i.Description,
                    i.Category,
                    i.Location,
                    Status = i.Status.ToString(),
                    Priority = i.Priority.ToString(),
                    i.CreatedAt
                })
                .ToListAsync();

            return Ok(issues);
        }

        // PUT: api/MaintenanceStaff/issues/{id}/start
        // Feature 2: Accept and start an assigned issue
        [HttpPut("issues/{id}/start")]
        public async Task<IActionResult> StartIssue(int id)
        {
            var staffIdValue = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(staffIdValue, out var staffId))
                return Unauthorized();

            var issue = await _context.Issues
                .FirstOrDefaultAsync(i =>
                    i.IssueId == id &&
                    i.AssignedStaffId == staffId);

            if (issue == null)
            {
                return NotFound(new
                {
                    message = "Assigned issue not found."
                });
            }

            if (issue.Status != IssueStatus.Assigned)
            {
                return BadRequest(new
                {
                    message = "Only assigned issues can be started."
                });
            }

            issue.Status = IssueStatus.InProgress;
            issue.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Issue accepted and work started successfully.",
                issueId = issue.IssueId,
                status = issue.Status.ToString(),
                updatedAt = issue.UpdatedAt
            });
        }

        // POST: api/MaintenanceStaff/issues/{id}/updates
        // Feature 3: Add work progress updates
        [HttpPost("issues/{id}/updates")]
        public async Task<IActionResult> AddWorkUpdate(
            int id,
            CreateWorkUpdateDto dto)
        {
            var staffIdValue = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(staffIdValue, out var staffId))
                return Unauthorized();

            var issue = await _context.Issues
                .FirstOrDefaultAsync(i =>
                    i.IssueId == id &&
                    i.AssignedStaffId == staffId);

            if (issue == null)
            {
                return NotFound(new
                {
                    message = "Assigned issue not found."
                });
            }

            if (issue.Status != IssueStatus.InProgress)
            {
                return BadRequest(new
                {
                    message = "Work updates can only be added to issues in progress."
                });
            }

            var workUpdate = new WorkUpdate
            {
                IssueId = id,
                StaffId = staffId,
                Notes = dto.Notes,
                CreatedAt = DateTime.UtcNow
            };

            _context.WorkUpdates.Add(workUpdate);

            issue.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Work update added successfully.",
                workUpdateId = workUpdate.WorkUpdateId,
                issueId = workUpdate.IssueId,
                notes = workUpdate.Notes,
                createdAt = workUpdate.CreatedAt
            });
        }

        // GET: api/MaintenanceStaff/issues/{id}/updates
        // Feature 3: View work progress updates
        [HttpGet("issues/{id}/updates")]
        public async Task<IActionResult> GetWorkUpdates(int id)
        {
            var staffIdValue = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(staffIdValue, out var staffId))
                return Unauthorized();

            var issueExists = await _context.Issues
                .AnyAsync(i =>
                    i.IssueId == id &&
                    i.AssignedStaffId == staffId);

            if (!issueExists)
            {
                return NotFound(new
                {
                    message = "Assigned issue not found."
                });
            }

            var updates = await _context.WorkUpdates
                .AsNoTracking()
                .Where(w => w.IssueId == id)
                .OrderByDescending(w => w.CreatedAt)
                .Select(w => new
                {
                    w.WorkUpdateId,
                    w.Notes,
                    w.CreatedAt
                })
                .ToListAsync();

            return Ok(updates);
        }


        // PUT: api/MaintenanceStaff/issues/{id}/resolve
        // Feature 4: Resolve an assigned issue
        [HttpPut("issues/{id}/resolve")]
        public async Task<IActionResult> ResolveIssue(int id)
        {
            var staffIdValue = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(staffIdValue, out var staffId))
                return Unauthorized();

            var issue = await _context.Issues
                .FirstOrDefaultAsync(i =>
                    i.IssueId == id &&
                    i.AssignedStaffId == staffId);

            if (issue == null)
            {
                return NotFound(new
                {
                    message = "Assigned issue not found."
                });
            }

            if (issue.Status != IssueStatus.InProgress)
            {
                return BadRequest(new
                {
                    message = "Only issues in progress can be resolved."
                });
            }

            issue.Status = IssueStatus.Resolved;
            issue.ResolvedAt = DateTime.UtcNow;
            issue.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Issue resolved successfully.",
                issueId = issue.IssueId,
                status = issue.Status.ToString(),
                resolvedAt = issue.ResolvedAt
            });
        }

    }
}
