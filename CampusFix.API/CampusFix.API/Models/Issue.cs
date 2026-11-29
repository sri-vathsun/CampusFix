
using System.ComponentModel.DataAnnotations;
using CampusFix.API.Enums;

namespace CampusFix.API.Models
{
    public class Issue
    {
        public int IssueId { get; set; }

        [Required]
        [MaxLength(150)]
        public string Title { get; set; } = string.Empty;

        [Required]
        public string Description { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string Category { get; set; } = string.Empty;

        [Required]
        [MaxLength(200)]
        public string Location { get; set; } = string.Empty;

        public string? ImageUrl { get; set; }

        public IssueStatus Status { get; set; }
            = IssueStatus.Pending;

        public IssuePriority Priority { get; set; }
            = IssuePriority.Medium;

        // Student who reported the issue
        public int StudentId { get; set; }

        // Staff member assigned by Admin
        public int? AssignedStaffId { get; set; }

        public DateTime CreatedAt { get; set; }
            = DateTime.UtcNow;

        public DateTime? UpdatedAt { get; set; }

        public DateTime? ResolvedAt { get; set; }
    }
}
