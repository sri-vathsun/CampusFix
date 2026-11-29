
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
    [Authorize(Roles = "Student")]
    public class StudentController : ControllerBase
    {
        private readonly AppDbContext _context;

        public StudentController(AppDbContext context)
        {
            _context = context;
        }

        // POST: api/Student/issues
        [HttpPost("issues")]
        public async Task<IActionResult> ReportIssue(
            CreateIssueDto dto)
        {
            var studentIdValue = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(studentIdValue, out var studentId))
            {
                return Unauthorized();
            }

            var issue = new Issue
            {
                Title = dto.Title,
                Description = dto.Description,
                Category = dto.Category,
                Location = dto.Location,

                StudentId = studentId,

                Status = IssueStatus.Pending,
                Priority = IssuePriority.Medium,

                CreatedAt = DateTime.UtcNow
            };

            _context.Issues.Add(issue);

            await _context.SaveChangesAsync();

            return CreatedAtAction(
                nameof(ReportIssue),
                new { id = issue.IssueId },
                new
                {
                    message = "Issue reported successfully.",
                    issueId = issue.IssueId,
                    title = issue.Title,
                    status = issue.Status.ToString(),
                    priority = issue.Priority.ToString()
                });
        }


        // GET: api/Student/issues
        [HttpGet("issues")]
        public async Task<IActionResult> GetMyIssues()
        {
            var studentIdValue = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(studentIdValue, out var studentId))
            {
                return Unauthorized();
            }

            var issues = await _context.Issues
                .AsNoTracking()
                .Where(i => i.StudentId == studentId)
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
                    i.CreatedAt,
                    i.UpdatedAt,
                    i.ResolvedAt
                })
                .ToListAsync();

            return Ok(issues);
        }



        [HttpGet("issues/{id}")]
        public async Task<IActionResult> GetMyIssueById(int id)
        {
            var studentIdValue = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(studentIdValue, out var studentId))
            {
                return Unauthorized();
            }

            var issue = await _context.Issues
                .AsNoTracking()
                .Where(i => i.IssueId == id &&
                            i.StudentId == studentId)
                .Select(i => new
                {
                    i.IssueId,
                    i.Title,
                    i.Description,
                    i.Category,
                    i.Location,

                    Status = i.Status.ToString(),
                    Priority = i.Priority.ToString(),

                    i.CreatedAt,
                    i.UpdatedAt,
                    i.ResolvedAt,

                    AssignedStaffName = _context.Users
                        .Where(u => u.UserId == i.AssignedStaffId)
                        .Select(u => u.FullName)
                        .FirstOrDefault()
                })
                .FirstOrDefaultAsync();

            if (issue == null)
            {
                return NotFound(new
                {
                    message = "Issue not found."
                });
            }


            return Ok(new
            {
                issue,
                progress = new object[]
                {
        new
        {
            status = "Pending",
            completed = true,
            message = "Issue reported successfully.",
            date = (DateTime?)issue.CreatedAt
        },
        new
        {
            status = "Assigned",
            completed = issue.Status == IssueStatus.Assigned.ToString() ||
            issue.Status == IssueStatus.InProgress.ToString() ||
            issue.Status == IssueStatus.Resolved.ToString(),
            message = "Issue assigned to maintenance staff.",
            date = (DateTime?)null
        },
        new
        {
            status = "InProgress",
           completed = issue.Status == IssueStatus.InProgress.ToString() ||
            issue.Status == IssueStatus.Resolved.ToString(),
            message = "Maintenance work is in progress.",
            date = (DateTime?)null
        },
        new
        {
            status = "Resolved",
            completed = issue.Status == IssueStatus.Resolved.ToString(),
            message = "Issue resolved successfully.",
            date = issue.ResolvedAt
        }
                }
            });

        }


        // POST: api/Student/issues/{id}/feedback
        [HttpPost("issues/{id}/feedback")]
        public async Task<IActionResult> SubmitFeedback(
            int id,
            CreateFeedbackDto dto)
        {
            var studentIdValue = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(studentIdValue, out var studentId))
            {
                return Unauthorized();
            }

            var issue = await _context.Issues
                .FirstOrDefaultAsync(i =>
                    i.IssueId == id &&
                    i.StudentId == studentId);

            if (issue == null)
            {
                return NotFound(new
                {
                    message = "Issue not found."
                });
            }

            if (issue.Status != IssueStatus.Resolved)
            {
                return BadRequest(new
                {
                    message = "Feedback can only be submitted for resolved issues."
                });
            }

            var feedbackExists = await _context.Feedbacks
                .AnyAsync(f => f.IssueId == id);

            if (feedbackExists)
            {
                return BadRequest(new
                {
                    message = "Feedback has already been submitted for this issue."
                });
            }

            var feedback = new Feedback
            {
                IssueId = id,
                StudentId = studentId,
                Rating = dto.Rating,
                Comments = dto.Comments,
                CreatedAt = DateTime.UtcNow
            };

            _context.Feedbacks.Add(feedback);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Feedback submitted successfully.",
                feedbackId = feedback.FeedbackId,
                issueId = feedback.IssueId,
                rating = feedback.Rating,
                comments = feedback.Comments
            });
        }


        // GET: api/Student/feedback
        [HttpGet("feedback")]
        public async Task<IActionResult> GetMyFeedback()
        {
            var studentIdValue = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(studentIdValue, out var studentId))
            {
                return Unauthorized();
            }

            var feedback = await _context.Feedbacks
                .AsNoTracking()
                .Where(f => f.StudentId == studentId)
                .OrderByDescending(f => f.CreatedAt)
                .Select(f => new
                {
                    f.FeedbackId,
                    f.IssueId,
                    f.Rating,
                    f.Comments,
                    f.CreatedAt
                })
                .ToListAsync();

            return Ok(feedback);
        }


    }
}
