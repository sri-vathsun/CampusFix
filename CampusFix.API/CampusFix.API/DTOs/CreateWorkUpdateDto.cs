using System.ComponentModel.DataAnnotations;

namespace CampusFix.API.DTOs
{
    public class CreateWorkUpdateDto
    {
        [Required]
        [MaxLength(1000)]
        public string Notes { get; set; } = string.Empty;
    }
}
