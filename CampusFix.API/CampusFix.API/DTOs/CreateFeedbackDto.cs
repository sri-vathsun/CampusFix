
using System.ComponentModel.DataAnnotations;

namespace CampusFix.API.DTOs
{
    public class CreateFeedbackDto
    {
        [Range(1, 5)]
        public int Rating { get; set; }

        [MaxLength(500)]
        public string? Comments { get; set; }
    }
}
