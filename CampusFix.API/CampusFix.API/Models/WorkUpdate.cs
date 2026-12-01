using System.ComponentModel.DataAnnotations;

namespace CampusFix.API.Models
{
    public class WorkUpdate
    {
        public int WorkUpdateId { get; set; }

        public int IssueId { get; set; }

        public int StaffId { get; set; }

        [Required]
        [MaxLength(1000)]
        public string Notes { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
