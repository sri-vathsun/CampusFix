
using System.ComponentModel.DataAnnotations;

namespace CampusFix.API.Models
{
    public class Feedback
    {
        public int FeedbackId { get; set; }

        public int IssueId { get; set; }

        public int StudentId { get; set; }

        [Range(1, 5)]
        public int Rating { get; set; }

        [MaxLength(500)]
        public string? Comments { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
