
using System.ComponentModel.DataAnnotations;

namespace CampusFix.API.DTOs
{
    public class AssignIssueDto
    {
        [Required]
        [Range(1, int.MaxValue)]
        public int StaffId { get; set; }
    }
}
